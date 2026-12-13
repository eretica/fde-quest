#!/usr/bin/env node
// 4ペルソナ自動周回: 既存の `npm run playtest`（ネタバレなしCLI＝scripts/playtest-cli.mjs）を内部から呼び出し、
// beginner / impatient / cautious / contrarian の4タイプで通しプレイして、行動列・結果・詰まり箇所・バランス集計を保存する。
//
// 使い方:
//   npm run qa:personas -- --case <id> [--runs 1] [--engine claude|codex|heuristic]
//                          [--level <N>] [--seed <n>] [--max-llm-calls <N>] [--max-steps <N>] [--out <dir>] [--personas a,b]
//
// --engine claude|codex : ペルソナ役をローカルLLMが演じる（1手=1呼び出し。--max-llm-calls で上限ガード、超過後は決定論の
//                         ペルソナ規則で残りを自動プレイして完走させる）
// --engine heuristic    : LLMを一切呼ばず、決定論のペルソナ規則だけで周回（コスト0。配線確認・CI向け）
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const PLAYTEST = join(ROOT, 'scripts/playtest-cli.mjs');

const USAGE = `使い方: npm run qa:personas -- --case <id> [オプション]
  --case <id>            案件ID（必須）
  --runs <N>             ペルソナごとの周回数（既定 1）
  --engine <e>           claude（既定）| codex | heuristic（LLMなし）
  --level <N>            プレイ時のFDEレベル（既定: 案件の recommendedLevel）
  --seed <n>             基準シード（既定 20260101。ペルソナ/周回ごとに派生）
  --max-llm-calls <N>    1周あたりのLLM呼び出し上限（既定 40。超過後は決定論ルールで続行）
  --max-steps <N>        1周あたりの総コマンド数上限（既定 80）
  --personas <a,b,..>    実行ペルソナの絞り込み（既定 beginner,impatient,cautious,contrarian）
  --out <dir>            出力先（既定 .ai-reports/qa-personas-<timestamp>/）
  -h, --help             このヘルプ`;

const PERSONAS = {
  beginner: {
    label: '初心者',
    prompt:
      'あなたはFDEの初心者です。直前の「🎓 コーチング」の助言を素直に信じ、助言に出てきたカードや観点をそのまま次の一手に使います。迷ったら手札の上から順に試します。自分から危険そうな手は打ちません。',
  },
  impatient: {
    label: 'せっかち',
    prompt:
      'あなたはせっかちなFDEです。ヒアリングは早めに切り上げ、2〜3個パネルが取れたら提案書・決裁へ進みたがります。安いAPのカードで素早く回し、提案書は最初に目に付いた裏付け済みの案を選びます。',
  },
  cautious: {
    label: '慎重派',
    prompt:
      'あなたは慎重派のFDEです。安全・整理・事前共有資料の確認を重視します。目的・予算・期限の確認や整理・合意のカードを好み、ハイリスクなカードや根拠のない提案は避けます。提案書は安全性の高い裏付け済みの案を選びます。',
  },
  contrarian: {
    label: '逆張り',
    prompt:
      'あなたは逆張りのFDEです。あえて強引な質問や、他の人が選ばない順番・カードを試します（後半の証言から攻める、高APカードを先に切る、インパクトの大きい案を選ぶ）。ただしルールに反する不正なコマンドは出しません。',
  },
};

const HEARING_COMMANDS = ['play', 'interrupt', 'proposal-view', 'proposal-submit', 'objection'];

// ---------- 引数 ----------
function parseArgs(argv) {
  const opts = {};
  for (let i = 0; i < argv.length; i += 1) {
    const t = argv[i];
    if (t === '-h' || t === '--help') {
      opts.help = '1';
      continue;
    }
    if (!t.startsWith('--')) throw new Error(`不明な引数: ${t}`);
    const key = t.slice(2);
    const next = argv[i + 1];
    if (next === undefined || next.startsWith('--')) opts[key] = '';
    else {
      opts[key] = next;
      i += 1;
    }
  }
  return opts;
}

// ---------- CLI 解決（llm-eval.sh / run-codex-task.sh と同じ探索） ----------
function resolveClaude() {
  if (process.env.CLAUDE_BIN && existsSync(process.env.CLAUDE_BIN)) return process.env.CLAUDE_BIN;
  if (existsSync('/opt/homebrew/bin/claude')) return '/opt/homebrew/bin/claude';
  const w = spawnSync('which', ['claude'], { encoding: 'utf8' });
  return w.status === 0 ? w.stdout.trim() : '';
}
function resolveCodex() {
  if (process.env.CODEX_BIN && existsSync(process.env.CODEX_BIN)) return process.env.CODEX_BIN;
  // asdf shim は .tool-versions 不在で失敗するため実体を優先
  const base = join(homedir(), '.asdf/installs/nodejs');
  if (existsSync(base)) {
    const versions = readdirSync(base)
      .filter((v) => existsSync(join(base, v, 'bin/codex')))
      .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
    if (versions.length > 0) return join(base, versions[versions.length - 1], 'bin/codex');
  }
  const w = spawnSync('which', ['codex'], { encoding: 'utf8' });
  return w.status === 0 ? w.stdout.trim() : '';
}

// ---------- playtest 呼び出し ----------
function playtest(argv) {
  const r = spawnSync('node', [PLAYTEST, ...argv], { cwd: ROOT, encoding: 'utf8', timeout: 120000 });
  return { code: r.status ?? 1, stdout: r.stdout ?? '', stderr: r.stderr ?? '' };
}

function recommendedLevel(caseId) {
  try {
    const src = readFileSync(join(ROOT, 'src/data/cases', caseId, 'scenario.ts'), 'utf8');
    const m = src.match(/recommendedLevel:\s*(\d+)/);
    if (m) return Number(m[1]);
  } catch {
    /* 既定へ */
  }
  return 1;
}

// ---------- 乱数（再現性） ----------
function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

// ---------- 画面パーサ（ネタバレなしCLI出力） ----------
function parseBoard(screen) {
  const idx = screen.lastIndexOf('■ 盤面');
  if (idx < 0) return null;
  const text = screen.slice(idx);
  const m = text.match(/■ 盤面: ターン(\d+) \/ AP (\d+)\/(\d+) \/ 信頼 (\d+)\/(\d+)/);
  if (!m) return null;
  const hand = [];
  const lines = text.split('\n');
  for (let i = 0; i < lines.length; i += 1) {
    const h = lines[i].match(/^ {2}(\S+) 「(.+?)」 AP(\d+) \/ (.*)$/);
    if (!h) continue;
    const mode = lines[i + 1] ?? '';
    hand.push({
      id: h[1],
      name: h[2],
      ap: Number(h[3]),
      effect: h[4],
      optional: mode.includes('targetMode=optional'),
      blocked: mode.includes('⛔'),
    });
  }
  const highlights = [];
  for (const l of lines) {
    const t = l.match(/^ {4}- ハイライト: statementId=(\S+) targetId=(\S+) phrase=「(.*)」( 🔥)?$/);
    if (t) highlights.push({ statementId: t[1], targetId: t[2], phrase: t[3], hot: Boolean(t[4]) });
  }
  return {
    turn: Number(m[1]),
    ap: Number(m[2]),
    maxAp: Number(m[3]),
    trust: Number(m[4]),
    maxTrust: Number(m[5]),
    unlocked: (text.match(/✅確定/g) ?? []).length,
    apExhausted: text.includes('APが尽きました'),
    hand,
    highlights,
    interrupt: text.includes('⚡ 突発イベント') ? parseChoices(text, /^ {3}- ([A-H]): (.*?) — 「(.*)」$/) : null,
  };
}

function parseChoices(text, re) {
  const out = [];
  for (const l of text.split('\n')) {
    const m = l.match(re);
    if (m) out.push({ letter: m[1], label: m[2], text: m[3] ?? m[2] });
  }
  return out;
}

function parseChoicePrompt(screen) {
  if (!screen.includes('🎯 勝負どころ')) return null;
  const out = [];
  for (const l of screen.split('\n')) {
    const m = l.match(/^ {2}- ([A-H]): 「(.*)」$/);
    if (m) out.push({ letter: m[1], text: m[2] });
  }
  return out.length > 0 ? out : null;
}

function parseProposal(screen) {
  const chapters = [];
  const lines = screen.split('\n');
  let cur = null;
  for (let i = 0; i < lines.length; i += 1) {
    const c = lines[i].match(/^■ 第(\d+)章 slotId=(\S+)「(.*)」/);
    if (c) {
      cur = { slotId: c[2], options: [] };
      chapters.push(cur);
      continue;
    }
    const o = lines[i].match(/^ {2}- ([A-H]): 「(.*)」\[(裏付け済み|裏付け未確認)\]/);
    if (o && cur) {
      let tradeoff = null;
      for (let j = i + 1; j < Math.min(lines.length, i + 8); j += 1) {
        if (/^ {2}- [A-H]:/.test(lines[j]) || lines[j].startsWith('■')) break;
        const t = lines[j].match(/速度(\d) \/ インパクト(\d) \/ 安全性(\d)/);
        if (t) tradeoff = { speed: +t[1], impact: +t[2], safety: +t[3] };
      }
      cur.options.push({ letter: o[1], title: o[2], backed: o[3] === '裏付け済み', tradeoff });
    }
  }
  return chapters;
}

function parseObjection(screen) {
  if (!screen.includes('■ 決裁者反論')) return null;
  const need = Number((screen.match(/必要な根拠枚数: (\d)枚/) ?? [])[1] ?? 1);
  const panels = [];
  for (const l of screen.split('\n')) {
    const m = l.match(/^ {3}- (\S+) \[(.*?)\] /);
    if (m && !l.includes('statementId=')) panels.push(m[1]);
  }
  return { need, panels };
}

function parseResult(screen) {
  if (!screen.includes('最終リザルト')) return null;
  const r = screen.match(/ランク: (\S+) \/ 総合スコア: (\d+) \/ クリア: (はい|いいえ)/);
  const p = screen.match(/発掘パネル: (\d+)\/(\d+)/);
  const b = screen.match(/■ 炎上IF（(\d+)件）/);
  const e = screen.match(/獲得EXP: (\d+)/);
  const tags = {};
  for (const l of screen.split('\n')) {
    const m = l.match(/^ {2}T\d+ .* \/ 信頼[+-]\d+ AP[+-]\d+ \/ (critical|partial|miss|landmine_hit|rapport)/);
    if (m) tags[m[1]] = (tags[m[1]] ?? 0) + 1;
  }
  return {
    rank: r?.[1] ?? '?',
    score: r ? Number(r[2]) : null,
    cleared: r ? r[3] === 'はい' : null,
    aborted: screen.includes('信頼度が0になり商談は打ち切り'),
    unlockedPanels: p ? Number(p[1]) : null,
    totalPanels: p ? Number(p[2]) : null,
    burnoutCount: b ? Number(b[1]) : 0,
    expGained: e ? Number(e[1]) : null,
    feedbackTagCounts: tags,
  };
}

// ---------- ペルソナ規則（決定論） ----------
const SAFE_WORDS = /整理|合意|確認|目的|予算|期限|資料|数字|頻度|ゴール/;
const RISKY_WORDS = /それ本当|AI要り|切り出し|提案/;

function pickLetter(persona, options, rand) {
  if (options.length === 0) return 'A';
  const byLen = [...options].sort((a, b) => (b.text ?? '').length - (a.text ?? '').length);
  switch (persona) {
    case 'cautious':
      return byLen[0].letter;
    case 'impatient':
      return byLen[byLen.length - 1].letter;
    case 'contrarian':
      return options[options.length - 1].letter;
    default:
      return options[Math.floor(rand() * Math.min(2, options.length))].letter;
  }
}

/** 直前の画面から次のコマンド（argv）を決める。null は決められない（詰まり） */
function decideHeuristic(persona, ctx) {
  const { screen, lastCoaching, rand, tried, blocked } = ctx;
  const result = parseResult(screen);
  if (result) return { done: true };

  const choicePrompt = parseChoicePrompt(screen);
  if (choicePrompt && ctx.lastPlay) {
    return { argv: [...ctx.lastPlay, '--choice', pickLetter(persona, choicePrompt, rand)], note: '聞き方を選択' };
  }

  const objection = parseObjection(screen);
  if (objection) {
    const picks =
      persona === 'contrarian' ? objection.panels.slice(-objection.need) : objection.panels.slice(0, objection.need);
    return { argv: ['objection', '--panels', picks.length > 0 ? picks.join(',') : 'none'], note: '反論に根拠を提示' };
  }

  if (screen.includes('=== 提案書ビルダー') && !screen.includes('■ 盤面')) {
    const chapters = parseProposal(screen);
    const slots = chapters.map((ch) => {
      let opts = ch.options;
      const backed = opts.filter((o) => o.backed);
      let pick = backed[0] ?? opts[0];
      if (persona === 'cautious') {
        pick = [...(backed.length > 0 ? backed : opts)].sort((a, b) => (b.tradeoff?.safety ?? 0) - (a.tradeoff?.safety ?? 0))[0] ?? pick;
      } else if (persona === 'contrarian') {
        pick = [...opts].sort((a, b) => (b.tradeoff?.impact ?? 0) - (a.tradeoff?.impact ?? 0))[0] ?? pick;
      }
      return `${ch.slotId}=${pick?.letter ?? 'A'}`;
    });
    return { argv: ['proposal-submit', '--slots', slots.join(',')], note: '提案書を提出' };
  }

  const board = parseBoard(screen);
  if (!board) return { argv: ['status'], note: '画面不明のため状態確認', status: true };

  if (board.interrupt && board.interrupt.length > 0) {
    return { argv: ['interrupt', '--choice', pickLetter(persona, board.interrupt, rand)], note: '突発イベントに回答' };
  }

  const wantsProposal =
    board.apExhausted ||
    board.ap <= 0 ||
    (persona === 'impatient' && (board.turn >= 5 || (board.unlocked >= 2 && board.turn >= 3)));
  if (wantsProposal) return { argv: ['proposal-view'], note: 'ヒアリングを終えて提案書へ' };

  let cards = board.hand.filter((c) => !c.blocked && c.ap <= board.ap && !blocked.has(c.id));
  if (cards.length === 0) return { argv: ['proposal-view'], note: '使えるカードがなく提案書へ' };

  const coachNames = [...(lastCoaching ?? '').matchAll(/「([^」]+)」/g)].map((m) => m[1]);
  const score = (c) => {
    switch (persona) {
      case 'beginner':
        return coachNames.some((n) => c.name.includes(n) || n.includes(c.name)) ? 100 : 0;
      case 'impatient':
        return 10 - c.ap;
      case 'cautious':
        return (SAFE_WORDS.test(c.name + c.effect) ? 10 : 0) - (RISKY_WORDS.test(c.name) ? 8 : 0) - c.ap * 0.1;
      default:
        return c.ap;
    }
  };
  cards = cards
    .map((c, i) => ({ c, s: score(c), i }))
    .sort((a, b) => b.s - a.s || a.i - b.i)
    .map((x) => x.c);

  for (const card of cards) {
    const hl = board.highlights;
    const pickTarget = () => {
      if (hl.length === 0) return null;
      const keyOf = (h) => `${card.id}:${h.statementId}:${h.targetId}`;
      let pool = hl.filter((h) => (tried[keyOf(h)] ?? 0) < 1);
      if (pool.length === 0) pool = hl.filter((h) => (tried[keyOf(h)] ?? 0) < 2);
      if (pool.length === 0) return null;
      const hot = pool.filter((h) => h.hot);
      const ordered = hot.length > 0 ? hot : pool;
      return persona === 'contrarian' ? ordered[ordered.length - 1] : ordered[0];
    };
    const useGlobal =
      card.optional && (persona === 'cautious' ? board.unlocked >= 2 || hl.length === 0 : hl.length === 0);
    if (useGlobal) {
      if ((tried[`${card.id}:global`] ?? 0) >= 1) continue;
      return { argv: ['play', '--card', card.id], note: `${card.name}（盤面全体）`, playKey: `${card.id}:global` };
    }
    const t = pickTarget();
    if (!t) {
      if (card.optional && (tried[`${card.id}:global`] ?? 0) < 1) {
        return { argv: ['play', '--card', card.id], note: `${card.name}（盤面全体）`, playKey: `${card.id}:global` };
      }
      continue;
    }
    return {
      argv: ['play', '--card', card.id, '--statement', t.statementId, '--target', t.targetId],
      note: `${card.name} →「${t.phrase}」`,
      playKey: `${card.id}:${t.statementId}:${t.targetId}`,
    };
  }
  return { argv: ['proposal-view'], note: '打てる手が尽きて提案書へ' };
}

// ---------- LLM ----------
function callLlm(engine, bin, prompt) {
  if (engine === 'claude') {
    const r = spawnSync(bin, ['-p', '--model', 'sonnet', '--permission-mode', 'plan'], {
      input: prompt,
      encoding: 'utf8',
      timeout: 180000,
      maxBuffer: 16 * 1024 * 1024,
    });
    return r.status === 0 ? r.stdout : null;
  }
  const outFile = join(ROOT, '.ai-reports', `.qa-persona-codex-${process.pid}.txt`);
  mkdirSync(dirname(outFile), { recursive: true });
  const r = spawnSync(bin, ['exec', '--skip-git-repo-check', '-s', 'read-only', '-C', ROOT, '-o', outFile, '-'], {
    input: prompt,
    encoding: 'utf8',
    timeout: 240000,
    maxBuffer: 16 * 1024 * 1024,
  });
  if (r.status !== 0 || !existsSync(outFile)) return null;
  return readFileSync(outFile, 'utf8');
}

function tokenize(line) {
  const out = [];
  const re = /"([^"]*)"|'([^']*)'|(\S+)/g;
  let m;
  while ((m = re.exec(line))) out.push(m[1] ?? m[2] ?? m[3]);
  return out;
}

function llmDecide(persona, ctx) {
  const { screen, history } = ctx;
  const prompt = `あなたはゲーム「FDEクエスト」のテストプレイヤーとして、次のペルソナを演じます。
【ペルソナ: ${PERSONAS[persona].label}】${PERSONAS[persona].prompt}

ルール: 画面に出ている情報だけで判断すること（ネタバレ知識は使わない）。次の1コマンドだけを決めてください。
使えるコマンド（--state は私が付けるので書かない）:
  play --card <cardId> [--statement <id> --target <id>] [--choice <A/B/C>]   ※「勝負どころ」の聞き方選択が出たら直前のplayに --choice を付けて再実行
  interrupt --choice <A/B/C>
  proposal-view
  proposal-submit --slots "slotId1=A,slotId2=B"
  objection --panels "panelId1,panelId2"   （根拠なしは --panels none）
  ヒアリング終了後に proposal-view → proposal-submit → objection の順で進みます。

直近の行動: ${history.slice(-4).join(' / ') || '(なし)'}

現在の画面:
${screen.slice(-7000)}

出力はJSONのみ: {"argv": "<コマンド文字列>", "reason": "<ペルソナとしての理由を1文>"}`;
  const raw = callLlm(ctx.engine, ctx.bin, prompt);
  if (!raw) return null;
  const s = raw.indexOf('{');
  const e = raw.lastIndexOf('}');
  if (s < 0 || e <= s) return null;
  try {
    const j = JSON.parse(raw.slice(s, e + 1));
    const tokens = tokenize(String(j.argv ?? ''));
    if (tokens[0] === 'npm') return null;
    const idx = tokens.indexOf('--state');
    if (idx >= 0) tokens.splice(idx, 2);
    if (!HEARING_COMMANDS.includes(tokens[0])) return null;
    return { argv: tokens, note: String(j.reason ?? '').slice(0, 120), llm: true };
  } catch {
    return null;
  }
}

// ---------- 1周ぶんの実行 ----------
function runOne(persona, runIndex, args) {
  const seed = (args.seed + PERSONA_KEYS.indexOf(persona) * 1000 + runIndex) >>> 0;
  const stateFile = join(args.out, `${persona}.run${runIndex + 1}.state.json`);
  const startArgv = ['start', '--case', args.caseId, '--level', String(args.level), '--state', stateFile, '--seed', String(seed)];
  const rand = rng(seed ^ 0x9e3779b9);
  const actions = [];
  const steps = [];
  const stuck = [];
  const tried = {};
  const blocked = new Set();
  let llmCalls = 0;
  let llmFallbacks = 0;
  let llmExhausted = false;

  const start = playtest(startArgv);
  if (start.code !== 0) {
    return {
      persona,
      run: runIndex + 1,
      seed,
      startArgv: ['start', ...startArgv.slice(1)],
      outcome: 'start_failed',
      error: start.stderr.trim(),
      actions,
      steps,
      stuck,
    };
  }
  let screen = start.stdout;
  let lastPlay = null;
  let lastCoaching = '';
  let sameCount = 0;
  let prevScreen = '';
  let finalScreen = '';
  let outcome = 'step_limit';
  const history = [];

  for (let step = 0; step < args.maxSteps; step += 1) {
    if (parseResult(screen)) {
      outcome = 'completed';
      finalScreen = screen;
      break;
    }
    const ctx = { screen, lastCoaching, rand, tried, blocked, lastPlay, history, engine: args.engine, bin: args.bin };
    let decision = null;
    if (args.engine !== 'heuristic' && llmCalls < args.maxLlmCalls) {
      llmCalls += 1;
      decision = llmDecide(persona, ctx);
      if (!decision) llmFallbacks += 1;
    } else if (args.engine !== 'heuristic' && !llmExhausted) {
      llmExhausted = true;
    }
    if (!decision) decision = decideHeuristic(persona, ctx);
    if (decision.done) {
      outcome = 'completed';
      finalScreen = screen;
      break;
    }
    const argv = decision.argv;
    if (decision.playKey) tried[decision.playKey] = (tried[decision.playKey] ?? 0) + 1;
    const res = playtest([...argv, '--state', stateFile]);
    const record = { step: step + 1, argv, note: decision.note ?? '', source: decision.llm ? 'llm' : 'rule', exitCode: res.code };
    actions.push(argv);
    history.push(argv.join(' '));
    if (res.code !== 0) {
      record.error = res.stderr.trim().slice(0, 300);
      steps.push(record);
      stuck.push({ step: step + 1, kind: 'command_error', argv, detail: record.error });
      if (argv[0] === 'play' && argv[2]) blocked.add(argv[2]);
      if (stuck.filter((s) => s.kind === 'command_error').length >= 4) {
        outcome = 'stuck';
        break;
      }
      continue;
    }
    const out = res.stdout;
    if (argv[0] === 'play') {
      if (out.includes('⛔ 使用不可')) {
        record.blocked = true;
        blocked.add(argv[2]);
        stuck.push({ step: step + 1, kind: 'card_blocked', argv, detail: (out.match(/⛔ 使用不可: (.*)/) ?? [])[1] ?? '' });
      } else if (!out.includes('🎯 勝負どころ')) {
        lastPlay = null;
        const c = out.match(/🎓 コーチング: (.*)/);
        if (c) lastCoaching = c[1];
      } else {
        lastPlay = argv.filter((_, i, a) => a[i - 1] !== '--choice' && a[i] !== '--choice');
      }
      const tr = out.match(/信頼 (\d+) → (\d+)（([+-]\d+)） \/ AP (\d+) → (\d+)/);
      if (tr) record.delta = { trust: `${tr[1]}→${tr[2]}`, ap: `${tr[4]}→${tr[5]}` };
    }
    steps.push(record);
    // 同一画面の繰り返し＝詰まり
    if (out === prevScreen) sameCount += 1;
    else sameCount = 0;
    prevScreen = out;
    if (out.trim().length > 0) screen = out;
    if (sameCount >= 2) {
      stuck.push({ step: step + 1, kind: 'no_progress', argv, detail: '同一画面が3回連続' });
      outcome = 'stuck';
      break;
    }
  }
  if (outcome === 'step_limit') stuck.push({ step: args.maxSteps, kind: 'step_limit', detail: `総コマンド数が上限(${args.maxSteps})に到達` });

  const result = parseResult(finalScreen || screen);
  return {
    persona,
    label: PERSONAS[persona].label,
    run: runIndex + 1,
    seed,
    startArgv: ['start', '--case', args.caseId, '--level', String(args.level), '--seed', String(seed)],
    engine: args.engine,
    llmCalls,
    llmFallbacks,
    llmCallsExhausted: llmExhausted,
    outcome,
    result,
    commandCount: actions.length,
    actions,
    steps,
    stuck,
  };
}

const PERSONA_KEYS = Object.keys(PERSONAS);

// ---------- main ----------
function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help !== undefined) {
    console.log(USAGE);
    return 0;
  }
  if (!opts.case) throw new Error('--case は必須です');
  const engine = opts.engine ?? 'claude';
  if (!['claude', 'codex', 'heuristic'].includes(engine)) throw new Error(`--engine は claude / codex / heuristic: ${engine}`);
  const runs = Number(opts.runs ?? '1');
  if (!Number.isInteger(runs) || runs < 1 || runs > 10) throw new Error('--runs は1〜10の整数');
  const personas = (opts.personas ? opts.personas.split(',') : PERSONA_KEYS).map((s) => s.trim());
  for (const p of personas) if (!PERSONAS[p]) throw new Error(`不明なペルソナ: ${p}（${PERSONA_KEYS.join('/')}）`);

  let bin = '';
  if (engine !== 'heuristic') {
    bin = engine === 'claude' ? resolveClaude() : resolveCodex();
    if (!bin) throw new Error(`ローカル ${engine} CLI が見つかりません（--engine heuristic ならLLMなしで実行できます）`);
  }
  const level = opts.level ? Number(opts.level) : recommendedLevel(opts.case);
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\..+/, '').replace('T', '-');
  const out = resolve(opts.out || join(ROOT, '.ai-reports', `qa-personas-${stamp}`));
  mkdirSync(out, { recursive: true });
  const args = {
    caseId: opts.case,
    engine,
    bin,
    level,
    seed: Number(opts.seed ?? '20260101') >>> 0,
    maxLlmCalls: Number(opts['max-llm-calls'] ?? '40'),
    maxSteps: Number(opts['max-steps'] ?? '80'),
    out,
  };

  console.log(`▶ qa:personas case=${args.caseId} level=${level} engine=${engine} runs=${runs} baseSeed=${args.seed}`);
  const all = [];
  for (const persona of personas) {
    for (let r = 0; r < runs; r += 1) {
      const rec = runOne(persona, r, args);
      all.push(rec);
      writeFileSync(join(out, `${persona}.run${r + 1}.json`), JSON.stringify(rec, null, 2));
      const res = rec.result;
      console.log(
        `  ${persona.padEnd(10)} run${r + 1}: ${rec.outcome.padEnd(11)} ` +
          (res ? `ランク${res.rank} ${res.score}点 パネル${res.unlockedPanels}/${res.totalPanels} EXP${res.expGained}` : '(結果なし)') +
          ` / コマンド${rec.commandCount ?? 0}${rec.llmCalls ? ` / LLM${rec.llmCalls}回` : ''}` +
          (rec.stuck?.length ? ` / 詰まり${rec.stuck.length}件` : '')
      );
    }
  }

  const completed = all.filter((r) => r.outcome === 'completed');
  const rankDist = {};
  const tagTotals = {};
  for (const r of completed) {
    rankDist[r.result.rank] = (rankDist[r.result.rank] ?? 0) + 1;
    for (const [k, v] of Object.entries(r.result.feedbackTagCounts)) tagTotals[k] = (tagTotals[k] ?? 0) + v;
  }
  const byPersona = Object.fromEntries(
    personas.map((p) => {
      const rs = all.filter((r) => r.persona === p);
      const done = rs.filter((r) => r.outcome === 'completed');
      const scores = done.map((r) => r.result.score).filter((s) => s !== null);
      return [
        p,
        {
          runs: rs.length,
          completed: done.length,
          avgScore: scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : null,
          ranks: done.map((r) => r.result.rank),
          stuckCount: rs.reduce((a, r) => a + (r.stuck?.length ?? 0), 0),
        },
      ];
    })
  );
  const summary = {
    generatedAt: new Date().toISOString(),
    caseId: args.caseId,
    level,
    engine,
    baseSeed: args.seed,
    runsPerPersona: runs,
    completionRate: all.length ? completed.length / all.length : 0,
    rankDistribution: rankDist,
    feedbackTagTotals: tagTotals,
    byPersona,
    stuckPoints: all.flatMap((r) => (r.stuck ?? []).map((s) => ({ persona: r.persona, run: r.run, ...s }))),
    runs: all.map((r) => ({
      persona: r.persona,
      run: r.run,
      seed: r.seed,
      outcome: r.outcome,
      startArgv: r.startArgv,
      actions: r.actions,
      result: r.result ?? null,
      llmCalls: r.llmCalls ?? 0,
    })),
  };
  writeFileSync(join(out, 'summary.json'), JSON.stringify(summary, null, 2));

  console.log(`\n完走率 ${Math.round(summary.completionRate * 100)}% / ランク分布 ${JSON.stringify(rankDist)} / 詰まり ${summary.stuckPoints.length}件`);
  for (const s of summary.stuckPoints.slice(0, 8)) console.log(`  ⚠ ${s.persona} run${s.run} step${s.step} [${s.kind}] ${s.detail ?? ''}`);
  console.log(`出力先: ${out}`);
  return summary.completionRate < 1 ? 1 : 0;
}

try {
  process.exitCode = main();
} catch (err) {
  process.stderr.write(`ERROR: ${err instanceof Error ? err.message : String(err)}\n`);
  process.exitCode = 2;
}
