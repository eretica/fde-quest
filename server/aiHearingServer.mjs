#!/usr/bin/env node
/**
 * FDEクエスト Phase 2: ローカルAIクライアント対話ブリッジサーバー
 *
 * ローカル契約の Claude Code CLI (`/opt/homebrew/bin/claude`) または
 * Codex CLI (asdf実体) を呼び出し、ペルソナ憑依＆厳格な PanelAiCriteria 判定を行う。
 *
 * 起動:
 *   node server/aiHearingServer.mjs
 *   AI_HEARING_PORT=8787 AI_HEARING_ENGINE=claude node server/aiHearingServer.mjs
 */

import http from 'node:http';
import { tmpdir } from 'node:os';
import { appendFileSync, existsSync, mkdirSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';

const PORT = Number(process.env.AI_HEARING_PORT || 8787);
const HOST = process.env.AI_HEARING_HOST || '127.0.0.1';
const DEFAULT_ENGINE =
  process.env.AI_HEARING_ENGINE === 'codex' ? 'codex' : 'claude';
const CLAUDE_MODEL = process.env.AI_HEARING_CLAUDE_MODEL || 'haiku';
const CLAUDE_FAST_ARGS = [
  '-p',
  '--model',
  CLAUDE_MODEL,
  '--output-format',
  'text',
  '--no-session-persistence',
  '--tools',
  '',
  '--disable-slash-commands',
  '--strict-mcp-config',
  '--setting-sources',
  '',
];
const CLAUDE_STREAM_ARGS = [
  '-p',
  '--model',
  CLAUDE_MODEL,
  '--input-format',
  'stream-json',
  '--output-format',
  'stream-json',
  '--include-partial-messages',
  '--verbose',
  '--no-session-persistence',
  '--tools',
  '',
  '--disable-slash-commands',
  '--strict-mcp-config',
  '--setting-sources',
  '',
];
const USE_PERSISTENT_WORKER = process.env.AI_HEARING_PERSISTENT_WORKER !== '0';
const WORKER_MAX_TURNS = Number(process.env.AI_HEARING_WORKER_MAX_TURNS || 16);
const REQUEST_TIMEOUT_MS = Number(process.env.AI_HEARING_TIMEOUT_MS || 45000);

function findClaudeBin() {
  const candidates = [
    process.env.CLAUDE_BIN,
    '/opt/homebrew/bin/claude',
    '/usr/local/bin/claude',
  ].filter(Boolean);
  for (const bin of candidates) {
    if (existsSync(bin)) return bin;
  }
  return null;
}

function findCodexBin() {
  if (process.env.CODEX_BIN && existsSync(process.env.CODEX_BIN)) {
    return process.env.CODEX_BIN;
  }
  const home = process.env.HOME || '';
  const asdfBase = join(home, '.asdf', 'installs', 'nodejs');
  if (existsSync(asdfBase)) {
    try {
      const versions = readdirSync(asdfBase).sort().reverse();
      for (const ver of versions) {
        const candidate = join(asdfBase, ver, 'bin', 'codex');
        if (existsSync(candidate)) return candidate;
      }
    } catch {
      // ignore
    }
  }
  const fallbacks = ['/opt/homebrew/bin/codex', '/usr/local/bin/codex'];
  for (const bin of fallbacks) {
    if (existsSync(bin)) return bin;
  }
  return null;
}

const REPO_ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const LOG_DIR_REL = '.ai-reports/ai-hearing-logs';
const LOG_DIR = join(REPO_ROOT, LOG_DIR_REL);

function localDateStamp(d = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** 1ターン＝1行のJSONLを追記する。失敗しても本処理は落とさない。 */
function appendTurnLog(body, outcome) {
  try {
    mkdirSync(LOG_DIR, { recursive: true });
    const scenarioId =
      String(body?.scenario?.id || 'unknown').replace(/[^A-Za-z0-9_-]/g, '_') ||
      'unknown';
    const rawUtterance = String(body?.utterance || '').trim();
    const state = body?.state || {};
    const entry = {
      timestamp: new Date().toISOString(),
      scenarioId,
      turn: state.turn ?? null,
      inputMode: body?.inputMode ?? null,
      targetSpeakerId: body?.targetSpeakerId ?? null,
      rawUtterance,
      normalizedUtterance: normalizeVoiceUtterance(rawUtterance),
      trustBefore: state.trust ?? null,
      remainingApBefore: state.remainingAp ?? null,
      panelStatesBefore: state.panelStates ?? null,
      ok: outcome.ok,
      engine: outcome.engine ?? null,
      latencyMs: outcome.latencyMs,
      result: outcome.result ?? null,
      error: outcome.error ?? null,
    };
    appendFileSync(
      join(LOG_DIR, `${localDateStamp()}_${scenarioId}.jsonl`),
      `${JSON.stringify(entry)}\n`,
      'utf8'
    );
  } catch (logErr) {
    console.warn(
      `[ai-hearing-server] log write failed: ${logErr instanceof Error ? logErr.message : logErr}`
    );
  }
}

const CLAUDE_BIN = findClaudeBin();
const CODEX_BIN = findCodexBin();

function resolveAllowedOrigin(req) {
  const origin = req?.headers?.origin;
  if (!origin) return null;
  if (/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) {
    return origin;
  }
  return null;
}

function sendJson(res, statusCode, payload, req) {
  const body = JSON.stringify(payload);
  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
  };
  const allowedOrigin = resolveAllowedOrigin(req);
  if (allowedOrigin) {
    headers['Access-Control-Allow-Origin'] = allowedOrigin;
    headers['Access-Control-Allow-Methods'] = 'GET, POST, OPTIONS';
    headers['Access-Control-Allow-Headers'] = 'Content-Type';
    headers['Vary'] = 'Origin';
  }
  res.writeHead(statusCode, headers);
  res.end(body);
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > 1024 * 1024) {
        reject(new Error('Request body too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const text = Buffer.concat(chunks).toString('utf8');
        resolve(text ? JSON.parse(text) : {});
      } catch (err) {
        reject(new Error(`Invalid JSON body: ${err.message}`));
      }
    });
    req.on('error', reject);
  });
}

function normalizeVoiceUtterance(text) {
  const jp = '[\\u3040-\\u30ff\\u3400-\\u9fff々ー、。，．！？]';
  const re = new RegExp(`(${jp})[ \\t\\u3000]+(?=${jp})`, 'g');
  let out = String(text || '').trim();
  for (let i = 0; i < 4; i += 1) {
    const next = out.replace(re, '$1');
    if (next === out) break;
    out = next;
  }
  return out.replace(/[上常乗]シス/g, '情シス').replace(/見つもり/g, '見積もり');
}

function buildStrictHearingPrompt(payload) {
  const { scenario, state, inputMode, targetSpeakerId } = payload;
  const rawUtterance = String(payload.utterance || '').trim();
  const utterance = normalizeVoiceUtterance(rawUtterance);
  const characters = Array.isArray(scenario?.characters) ? scenario.characters : [];
  const targetChar =
    characters.find((c) => c.id === targetSpeakerId) ||
    characters.find((c) => c.id === state?.activeSpeakerId) ||
    characters[0] || {
      id: 'client',
      name: 'クライアント担当者',
      role: 'sponsor',
      department: '事業部',
      personality: '多忙だが課題解決を望んでいる',
    };

  const panelStates = state?.panelStates || {};
  const panels = Array.isArray(scenario?.panels) ? scenario.panels : [];

  const panelGuide = panels
    .map((p) => {
      const current = panelStates[p.id] || 'locked';
      const criteria = p.aiCriteria || {};
      return [
        `- panelId: "${p.id}" | 現状: ${current} | 重要度: ${p.severity} | タイトル: ${p.title}`,
        `  確定要約(ネタバレ厳禁・解放時のみ表現可): ${p.summary}`,
        `  [hinted昇格条件]: ${criteria.hintCriteria || '関連領域に軽く触れたとき'}`,
        `  [unlocked解放条件]: ${criteria.discoveryCriteria || '具体的な数値・手順・制約まで踏み込んだとき'}`,
        `  [絶対に先に漏らしてはいけない情報]: ${criteria.forbiddenSpoiler || '聞かれていない核心事実'}`,
      ].join('\n');
    })
    .join('\n');

  const materials = Array.isArray(scenario?.brief?.preSharedMaterials)
    ? scenario.brief.preSharedMaterials
        .map((m) => `- [${m.category}] ${m.title}: ${m.summary}`)
        .join('\n')
    : 'なし';

  const recentLogs = Array.isArray(state?.logs)
    ? state.logs
        .slice(-8)
        .map(
          (l) =>
            `Turn ${l.turn}: [FDE] 「${l.playerQuestion || l.actionLabel}」 -> [${l.speakerId}] 「${l.dialogue}」 (trustDelta:${l.trustDelta})`
        )
        .join('\n')
    : '（初手）';

  const speakerList = characters
    .map(
      (c) =>
        `- id:"${c.id}" ${c.name} (${c.department} / ${c.role}) 性格:${c.personality}${c.hiddenAgenda ? ` / 本音・裏事情:${c.hiddenAgenda}` : ''}`
    )
    .join('\n');

  return `あなたは実戦FDEトレーニングゲーム『FDEクエスト』の厳格なAIクライアント＆FDE評価エンジンです。
以下の案件設定・ペルソナ・パネル解放基準に基づき、プレイヤー（FDE）の${inputMode === 'voice' ? '音声発話' : 'テキスト発話'}に対して応答し、必ず指定JSONのみを返してください。

# 絶対遵守ルール（厳格トレーニング基準）
0. **音声認識ノイズは揚げ足を取らず、案件文脈から意図を汲む**:
   - Web Speech API 由来の日本語文字間の半角スペース（例: \`本来 の 業務\`）、フィラー、同音異義語の誤変換（例: \`情シス\`→\`上シス\`、\`見積もり\`→\`見つもり\`）は入力ノイズです。誤字・不自然な区切り・言い淀みを理由に聞き返したり減点したりせず、案件文脈（冒頭発言・事前資料）から正しい意図を補って解釈してください。
1. **「本当に弾くべき丸投げ」と「自然な導入・業務フロー質問」を明確に分ける**:
   - ❌ **厳格に弾く**（\`feedbackTag: "miss"\`、\`trustDelta\` は \`-6\` 〜 \`-4\`、\`panelUpdates: []\`）:
     - 文脈・対象がゼロの丸投げ（「具体的に教えてください」「課題は何ですか？」「詳しく聞かせてください」「どうしたいですか？」だけの短文）。この場合は核心を補完して答えず、「具体的とおっしゃいますと、どの業務のどのあたりでしょう？」のようにリアルに聞き返す。
     - 根拠のない決めつけ、攻撃的・尋問口調、現場文脈を無視した専門用語・ソリューションの押し付け。
   - ✅ **誠実に応答して前進させる**（\`feedbackTag: "partial"\` または \`"critical"\`、\`trustDelta\` は \`+2\` 〜 \`+8\`、該当パネルを \`hinted\` または \`unlocked\`）:
     - 冒頭発言や事前資料の語句（例:「本来の業務」「情シス」「問い合わせ」）を拾って、業務の流れ・困りごと・背景を丁寧に尋ねる質問。これは丸投げではなく自然な導入質問です。
     - クライアントは「今の業務の流れや困っている感触」を自分の言葉でリアルに話し、手がかり（\`hinted\`）を開示して、次のターンで数値・頻度・内訳・制約へ深掘りできる会話の足場を作ること（\`forbiddenSpoiler\` に抵触しない範囲で）。
     - 1回の発話で数値まで聞けていなくても、「どの業務・誰の困りごと」に焦点が当たっていれば、関連する未解放パネルを \`hinted\` にし、\`coachingFeedback\` で「良い切り口で業務の流れを掴めました！次は具体的な件数や頻度・内訳に踏み込むと核心が確定します」のような納得感のある前向きなガイドを返すこと。
2. **\`forbiddenSpoiler\` の厳守**:
   - プレイヤーが具体的に切り込んでいない未解放パネルの核心事実・地雷・制約を、クライアントから先回りしてペラペラ喋ってはいけません。
3. **パネル解放は \`aiCriteria\` に厳密に従う**:
   - \`unlocked\` は、プレイヤーの質問が \`discoveryCriteria\` を実質的に満たしたときのみ許可します。
   - 方向性は良いが数値・条件・対象・運用フローの詰めが甘い場合は \`hinted\` に留めてください。
   - 既に \`unlocked\` のパネルは \`panelUpdates\` に含めないでください。
   - 1ターンに解放・ヒント昇格させるパネルは関連する最大2枚までにしてください。
4. **専門用語の押し付け・決めつけへのリアルな反応**:
   - 現場の文脈を確認せず専門用語やソリューションを押し付けたり、攻撃的・尋問口調だった場合は \`expression: "guarded"\` または \`"annoyed"\`、\`trustDelta: -10\` 〜 \`-5\` にしてください。
   - 逆に、相手の立場を尊重しつつ具体的な業務フロー・数値・制約・判断基準に踏み込んだ質問には \`expression: "impressed"\` または \`"surprised"\`、\`trustDelta: +6\` 〜 \`+12\` を返してください。
5. **クライアント発話の自然さ**:
   - 選択された話者（基本は \`${targetChar.id}\`、ただし別担当者の専門領域なら同席者にパスしてもよい）の口調・性格になりきり、2〜4文の自然な日本語で返答してください。
   - 会話セリフに「パネル」「解放」「要件定義ゲーム」などのメタ表現は一切入れないでください。

# 案件コンテキスト
- 案件名: ${scenario?.brief?.title || '不明'} (${scenario?.brief?.caseCode || ''})
- 顧客企業: ${scenario?.brief?.companyName || ''} (${scenario?.brief?.industry || ''})
- 概要: ${scenario?.brief?.summary || ''}
- 初期ヒアリング状況: ${scenario?.initialStatementText || ''}

# 事前共有資料（クライアントも共有済み前提）
${materials}

# 同席クライアント一覧
${speakerList}

# 今回の話しかけ対象（優先話者）
- id: "${targetChar.id}" (${targetChar.name})

# 現在の商談ステータス
- ターン: ${state?.turn ?? 0} / 残りAP: ${state?.remainingAp ?? 0}/${state?.maxAp ?? 10}
- 信頼度: ${state?.trust ?? 50}/${state?.maxTrust ?? 100}

# 隠された要件パネル＆厳格判定基準
${panelGuide}

# これまでの会話履歴
${recentLogs}

# プレイヤー（FDE）の今回の発話
「${utterance}」${utterance !== rawUtterance ? `\n（音声認識の生テキスト: 「${rawUtterance}」／スペース除去・誤変換補正済みの上記を解釈すること）` : ''}

# 出力フォーマット（純粋なJSONのみ。Markdownの\`\`\`json等は絶対に付けないこと）
{
  "speakerId": "応答する同席者のid（一覧にあるidのいずれか）",
  "dialogue": "クライアントの自然な返答（2〜4文、メタ表現禁止）",
  "expression": "neutral | guarded | sweating | impressed | angry のいずれか",
  "trustDelta": -12から+12の整数,
  "feedbackTag": "critical | partial | miss | landmine_hit | rapport のいずれか",
  "cutInText": "決定的発見や地雷回避・痛恨ミス時の短い演出フレーズ（8〜16文字、通常時は空文字）",
  "panelUpdates": [
    {
      "panelId": "上記一覧の実在するpanelId",
      "nextState": "hinted または unlocked",
      "evidenceQuote": "クライアント返答の中で根拠となる具体的な一文",
      "confidence": 0.0から1.0の数値
    }
  ],
  "coachingFeedback": "FDEトレーナー視点での1〜2文の総評（答えのネタバレ厳禁）",
  "goodPoints": ["この発話で良かったFDE観点（最大2個、なければ空配列）"],
  "missingPoints": ["次に踏み込むべき具体化ポイント（最大2個、ネタバレ禁止）"],
  "strictnessNote": "曖昧・丸投げ質問を弾いた場合のみ、なぜクライアントが答えなかったかを1文で説明（通常時は空文字）"
}`;
}

function runCli(bin, args, stdinText, opts = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(bin, args, {
      stdio: ['pipe', 'pipe', 'pipe'],
      env: { ...process.env },
      ...(opts.cwd ? { cwd: opts.cwd } : {}),
    });

    let stdout = '';
    let stderr = '';
    let settled = false;

    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        child.kill('SIGTERM');
        reject(new Error(`LLM CLI timed out after ${REQUEST_TIMEOUT_MS}ms`));
      }
    }, REQUEST_TIMEOUT_MS);

    child.stdout.on('data', (d) => {
      stdout += d.toString('utf8');
    });
    child.stderr.on('data', (d) => {
      stderr += d.toString('utf8');
    });
    child.on('error', (err) => {
      if (!settled) {
        settled = true;
        clearTimeout(timer);
        reject(err);
      }
    });
    child.on('close', (code) => {
      if (!settled) {
        settled = true;
        clearTimeout(timer);
        if (code !== 0 && !stdout.trim()) {
          reject(
            new Error(
              `LLM CLI exited with code ${code}: ${stderr.slice(0, 400)}`
            )
          );
        } else {
          resolve(stdout);
        }
      }
    });

    child.stdin.write(stdinText);
    child.stdin.end();
  });
}

function extractJsonObject(rawText) {
  const trimmed = String(rawText || '').trim();
  const withoutFences = trimmed
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  try {
    return JSON.parse(withoutFences);
  } catch {
    const firstBrace = withoutFences.indexOf('{');
    const lastBrace = withoutFences.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      const slice = withoutFences.slice(firstBrace, lastBrace + 1);
      return JSON.parse(slice);
    }
    throw new Error('Failed to parse JSON from LLM response');
  }
}

/**
 * Claude CLI 常駐ワーカー（--input-format stream-json / --output-format stream-json）。
 * 毎ターンの OS プロセス起動・CLI 初期化コスト（約1.5〜2.5秒）を 0ms にし、
 * コンテキスト肥大化・履歴汚染を防ぐため WORKER_MAX_TURNS 回ごとに自動リサイクルする。
 */
class ClaudePersistentWorker {
  constructor(bin, args, maxTurns = WORKER_MAX_TURNS) {
    this.bin = bin;
    this.args = args;
    this.maxTurns = maxTurns;
    this.child = null;
    this.buf = '';
    this.turns = 0;
    this.reqSeq = 0;
    this.active = null;
    this.activeSessionKey = null;
    this.initializedSessionKey = null;
    this.sentFactIds = new Set();
    this.queue = Promise.resolve();
  }

  canReuseSession(sessionKey) {
    return Boolean(
      sessionKey &&
        this.initializedSessionKey === sessionKey &&
        this.child &&
        !this.child.killed &&
        this.child.exitCode === null &&
        this.turns < this.maxTurns
    );
  }

  getSentFactIds(sessionKey) {
    if (!this.canReuseSession(sessionKey)) return new Set();
    return new Set(this.sentFactIds);
  }

  resetSession() {
    this.dispose();
    this.warmup();
  }

  ensureSpawned() {
    if (this.child && !this.child.killed && this.child.exitCode === null) {
      return;
    }
    this.buf = '';
    this.turns = 0;
    const child = spawn(this.bin, this.args, {
      stdio: ['pipe', 'pipe', 'pipe'],
      cwd: tmpdir(),
      env: { ...process.env },
    });
    this.child = child;

    child.stdout.on('data', (chunk) => {
      if (this.child !== child) return;
      this.buf += chunk.toString('utf8');
      let idx;
      while ((idx = this.buf.indexOf('\n')) >= 0) {
        const line = this.buf.slice(0, idx).trim();
        this.buf = this.buf.slice(idx + 1);
        if (!line) continue;
        let ev;
        try {
          ev = JSON.parse(line);
        } catch {
          continue;
        }
        if (
          ev.type === 'stream_event' &&
          ev.event?.type === 'content_block_delta' &&
          ev.event?.delta?.type === 'text_delta' &&
          this.active?.onDelta
        ) {
          const textDelta = ev.event.delta.text;
          if (typeof textDelta === 'string' && textDelta.length > 0) {
            try {
              this.active.onDelta(textDelta);
            } catch {
              // ignore stream callback error
            }
          }
        }
        if (ev.type === 'result' && this.active) {
          const cur = this.active;
          this.active = null;
          clearTimeout(cur.timer);
          if (ev.is_error) {
            cur.reject(new Error(String(ev.result || 'Claude stream-json error')));
          } else {
            cur.resolve(String(ev.result || ''));
          }
        }
      }
    });

    child.stderr.on('data', () => {
      // stderr noise ignored unless process exits abnormally
    });

    const handleExit = (errMsg) => {
      if (this.child !== child) return;
      this.child = null;
      if (this.active) {
        const cur = this.active;
        this.active = null;
        clearTimeout(cur.timer);
        cur.reject(new Error(errMsg));
      }
    };

    child.on('error', (err) => handleExit(`Claude worker spawn error: ${err.message}`));
    child.on('close', (code) => handleExit(`Claude worker exited unexpectedly (code=${code})`));
  }

  warmup() {
    if (!this.bin) return;
    try {
      this.ensureSpawned();
    } catch {
      // ignore warmup errors
    }
  }

  dispose() {
    if (this.child) {
      const c = this.child;
      this.child = null;
      try {
        c.stdin.end();
      } catch {
        // ignore
      }
      try {
        c.kill('SIGTERM');
      } catch {
        // ignore
      }
    }
    this.turns = 0;
    this.activeSessionKey = null;
    this.initializedSessionKey = null;
    this.sentFactIds = new Set();
  }

  ask(prompt, onDelta, sessionOpts = {}) {
    const { sessionKey = null, isSessionInit = false, allowedFactIds = [] } = sessionOpts || {};
    const run = async () => {
      // 別商談・別ステージ・やり直し等で sessionKey が変わった場合は、必ず旧プロセスを破棄してコンテキスト汚染をゼロにする
      if (sessionKey) {
        if (this.activeSessionKey && this.activeSessionKey !== sessionKey) {
          this.dispose();
        }
      } else if (this.activeSessionKey) {
        this.dispose();
      }

      this.ensureSpawned();
      this.reqSeq += 1;
      const content = sessionKey
        ? prompt
        : `[独立リクエスト #${this.reqSeq}: 直前までのメッセージは一切無視し、このリクエストの指示だけに従って純粋なJSONのみを返してください]\n\n${prompt}`;

      const out = await new Promise((resolve, reject) => {
        const timer = setTimeout(() => {
          if (this.active && this.active.resolve === resolve) {
            this.active = null;
            this.dispose();
            reject(new Error(`Claude persistent worker timed out after ${REQUEST_TIMEOUT_MS}ms`));
          }
        }, REQUEST_TIMEOUT_MS);

        this.active = { resolve, reject, timer, onDelta: typeof onDelta === 'function' ? onDelta : null };
        const payload = JSON.stringify({
          type: 'user',
          message: { role: 'user', content },
        });
        try {
          this.child.stdin.write(`${payload}\n`);
        } catch (err) {
          clearTimeout(timer);
          this.active = null;
          this.dispose();
          reject(err);
        }
      });

      this.turns += 1;
      if (sessionKey) {
        this.activeSessionKey = sessionKey;
        if (isSessionInit) {
          this.initializedSessionKey = sessionKey;
          this.sentFactIds = new Set(allowedFactIds);
        } else {
          for (const id of allowedFactIds) this.sentFactIds.add(id);
        }
      }
      if (this.turns >= this.maxTurns) {
        this.dispose();
        // 次ターンのために裏でプリウォーム
        this.warmup();
      }
      return out;
    };

    const next = this.queue.then(run, run);
    this.queue = next.catch(() => {});
    return next;
  }
}

const claudeWorker =
  USE_PERSISTENT_WORKER && CLAUDE_BIN
    ? new ClaudePersistentWorker(CLAUDE_BIN, CLAUDE_STREAM_ARGS, WORKER_MAX_TURNS)
    : null;

/**
 * 生成途中の JSON 文字列から "dialogue": "..." の値だけをリアルタイム抽出する。
 * プロンプトや JSON スキーマを変更せずに、クライアント返答テキストだけを逐次配信できる。
 */
function extractStreamingDialogue(rawJsonText) {
  const m = /"dialogue"\s*:\s*"/.exec(rawJsonText);
  if (!m) return '';
  let i = m.index + m[0].length;
  let out = '';
  while (i < rawJsonText.length) {
    const ch = rawJsonText[i];
    if (ch === '"') break;
    if (ch === '\\') {
      if (i + 1 >= rawJsonText.length) break;
      const next = rawJsonText[i + 1];
      if (next === 'n') {
        out += '\n';
        i += 2;
      } else if (next === 't') {
        out += '\t';
        i += 2;
      } else if (next === 'r') {
        i += 2;
      } else if (next === '"' || next === '\\' || next === '/') {
        out += next;
        i += 2;
      } else if (next === 'u') {
        if (i + 6 > rawJsonText.length) break;
        const hex = rawJsonText.slice(i + 2, i + 6);
        const code = Number.parseInt(hex, 16);
        if (!Number.isNaN(code)) out += String.fromCharCode(code);
        i += 6;
      } else {
        out += next;
        i += 2;
      }
    } else {
      out += ch;
      i += 1;
    }
  }
  return out;
}

async function callClaudeFast(prompt, onDelta, opts = {}) {
  const { isolated = false, sessionKey = null, isSessionInit = false, allowedFactIds = [] } = opts || {};
  if (claudeWorker && !isolated) {
    try {
      const out = await claudeWorker.ask(prompt, onDelta, {
        sessionKey,
        isSessionInit,
        allowedFactIds,
      });
      const tag = sessionKey && !isSessionInit ? 'delta' : 'warm';
      return { engine: `claude:${CLAUDE_MODEL}:${tag}`, parsed: extractJsonObject(out) };
    } catch (err) {
      console.warn(
        `[ai-hearing-server] persistent worker fallback to one-shot: ${err instanceof Error ? err.message : err}`
      );
      claudeWorker.dispose();
    }
  }
  const out = await runCli(CLAUDE_BIN, CLAUDE_FAST_ARGS, prompt, { cwd: tmpdir() });
  return { engine: `claude:${CLAUDE_MODEL}`, parsed: extractJsonObject(out) };
}

async function callLocalLlm(prompt, requestedEngine, onDelta, opts = {}) {
  const preferred =
    requestedEngine === 'codex' || requestedEngine === 'claude'
      ? requestedEngine
      : DEFAULT_ENGINE;

  if (preferred === 'claude' && CLAUDE_BIN) {
    return callClaudeFast(prompt, onDelta, opts);
  }

  if (preferred === 'codex' && CODEX_BIN) {
    const out = await runCli(
      CODEX_BIN,
      ['exec', '--skip-git-repo-check', '-'],
      prompt
    );
    return { engine: 'codex', parsed: extractJsonObject(out) };
  }

  // Fallback to whichever CLI exists
  if (CLAUDE_BIN) {
    return callClaudeFast(prompt, onDelta, opts);
  }

  if (CODEX_BIN) {
    const out = await runCli(
      CODEX_BIN,
      ['exec', '--skip-git-repo-check', '-'],
      prompt
    );
    return { engine: 'codex', parsed: extractJsonObject(out) };
  }

  throw new Error(
    'Neither local claude nor codex CLI was found on this machine.'
  );
}

// ===========================================================================
// AIライブ商談ルーム (/api/live-meeting/*)
// 3層分離: ①意味抽出(LLM) → ②決定論ルールで許可事実を確定 → ③演技＆メンター囁き(LLM)
// ※ ②は src/engine/liveMeetingDirector.ts の JS 版ミラー。クライアント側 Director が正本で、
//    サーバーは「未開示事実を演技LLMへ渡さない」ための保守的フィルタとして動く。
// ===========================================================================

const LM_LOG_DIR_REL = '.ai-reports/live-meeting-logs';
const LM_LOG_DIR = join(REPO_ROOT, LM_LOG_DIR_REL);
const LM_INTENTS = [
  'ask_workflow',
  'quantify',
  'probe_slip',
  'check_constraint',
  'check_data_permission',
  'translate_jargon',
  'use_heavy_jargon',
  'premature_solution',
  'overpromise',
  'confirm_understanding',
  'ask_stakeholder',
  'cite_material',
  'vague_open',
];
const LM_INTENT_GUIDE = {
  ask_workflow: '業務の流れ・普段の困りごとを尋ねている',
  quantify: '件数・頻度・時間など数字を尋ねている',
  probe_slip: '相手がポロッと漏らした一言（未回収の伏線）を掘り下げている',
  check_constraint: '制約・ルール・資料の状態を確認している',
  check_data_permission: 'データの範囲・権限・機密の扱いを確認している',
  translate_jargon: '専門用語を相手の言葉に噛み砕いて説明している',
  use_heavy_jargon: '相手のITリテラシーに対して専門用語を噛み砕かず連発している',
  premature_solution: '課題の把握前・確認前に解決策を押し付けている',
  overpromise: '未確認のまま期限や成果を断言・約束している（否定・留保は含めない）',
  confirm_understanding: '相手の話を言い換えて理解を確認している',
  ask_stakeholder: '承認者・関係部署・他部署の関与を確認している',
  cite_material: '共有資料の特定行を引用している',
  vague_open: '対象のない丸投げ質問（「具体的に教えて」等）',
};
const LM_VALID_EXPRESSIONS = new Set(['neutral', 'guarded', 'sweating', 'impressed', 'angry']);

function lmNorm(text) {
  return normalizeVoiceUtterance(String(text || ''))
    .normalize('NFKC')
    .toLowerCase()
    .replace(/\s+/g, '');
}

function lmValidateScenario(scenario) {
  return Boolean(
    scenario &&
      typeof scenario.id === 'string' &&
      scenario.persona &&
      Array.isArray(scenario.facts) &&
      Array.isArray(scenario.slips)
  );
}

function lmBadRequest(message) {
  return Object.assign(new Error(message), { status: 400 });
}

// --- ペルソナ振る舞い／学習支援（ADR-0021。liveMeetingPolicy.ts / Director のミラー） ---
// プリセット表・汎用文・判定パターン・プロンプト文面は TS と同じ JSON を読む（ここに手書きしない）
const LM_PRESETS = JSON.parse(
  readFileSync(join(REPO_ROOT, 'src', 'data', 'liveMeetings', 'presets.json'), 'utf8')
);
const LM_CONFUSED_RE = new RegExp(LM_PRESETS.patterns.confused);
const LM_WHOLESALE_RE = new RegExp(LM_PRESETS.patterns.wholesale);
const LM_BROAD_BLOCKING = LM_PRESETS.patterns.broadBlockingIntents;
const lmFillFog = (tpl, fogHint) => String(tpl).split('{fogHint}').join(fogHint);
const lmWarned = new Set();

function lmFieldOk(rule, v) {
  if (rule === 'boolean') return typeof v === 'boolean';
  if (rule === 'nonnegative_number') return typeof v === 'number' && Number.isFinite(v) && v >= 0;
  return Array.isArray(rule) && rule.includes(v);
}

/** defaults → preset → 案件 overrides。不正値は warn して既定へ（liveMeetingPolicy.resolvePreset のミラー） */
function lmResolvePreset(kind, config, scenarioId) {
  const table = LM_PRESETS[kind];
  const rules = LM_PRESETS.allowed[kind];
  const problems = [];
  let merged = { ...table.defaults };
  if (config) {
    const preset = table.presets[config.preset];
    if (!preset) problems.push(`${scenarioId}: 未知の ${kind} プリセット "${config.preset}"（既定を使用）`);
    else merged = { ...merged, ...preset };
  }
  for (const [key, val] of Object.entries(config?.overrides || {})) {
    if (!(key in rules)) problems.push(`${scenarioId}: ${kind}.overrides の未知の項目 "${key}"（無視）`);
    else if (!lmFieldOk(rules[key], val)) problems.push(`${scenarioId}: ${kind}.overrides.${key} の値が不正（プリセット値を使用）`);
    else merged[key] = val;
  }
  for (const [key, rule] of Object.entries(rules)) {
    if (!lmFieldOk(rule, merged[key])) merged[key] = table.defaults[key];
  }
  for (const p of problems) {
    if (!lmWarned.has(p)) {
      lmWarned.add(p);
      console.warn(`[live-meeting] ${p}`);
    }
  }
  return merged;
}
const lmBehavior = (scenario) => lmResolvePreset('persona', scenario?.persona?.behavior, scenario?.id);
const lmLearning = (scenario) => lmResolvePreset('learning', scenario?.learning, scenario?.id);

/** 丸投げへの案内（leadsWhenLost の人格のみ） */
function lmNavigationReply(scenario) {
  if (!lmBehavior(scenario).leadsWhenLost) return null;
  return scenario.guidance?.navigationReply || LM_PRESETS.fallback.navigationReply;
}

/** 振る舞いから演技プロンプトの指示行（liveMeetingPolicy.buildBehaviorPromptLines のミラー） */
function lmBehaviorPromptLines(scenario) {
  const b = lmBehavior(scenario);
  const P = LM_PRESETS.prompt;
  const nav = lmNavigationReply(scenario) || LM_PRESETS.fallback.navigationReply;
  return [
    P.answerStyle[b.answerStyle],
    P.jargonAffinity[b.jargonAffinity],
    String(P.leadsWhenLost[b.leadsWhenLost ? 'true' : 'false'] || '').split('{navigationReply}').join(nav),
    P.hookStyle[b.hookStyle],
  ].filter(Boolean);
}

/** learning.classification=broad: 大枠・素直な質問を拾い、完全な丸投げだけ vague_open（Director.relaxClassificationForLearning のミラー） */
function lmRelaxForLearning(scenario, state, classification) {
  if (lmLearning(scenario).classification !== 'broad') return classification;
  if (classification.intents.some((i) => LM_BROAD_BLOCKING.includes(i))) return classification;
  const hay = lmNorm(classification.utterance);
  if (
    LM_WHOLESALE_RE.test(String(classification.utterance).normalize('NFKC')) &&
    classification.matchedFactIds.length === 0 &&
    !classification.probedSlipId
  ) {
    return { ...classification, intents: ['vague_open'], matchedFactIds: [] };
  }
  const intents = new Set(classification.intents.filter((i) => i !== 'vague_open'));
  const matched = new Set(classification.matchedFactIds);
  const revealed = new Set(state?.revealedFactIds || []);
  const trust = state?.trust ?? scenario.initialTrust ?? 50;
  const hit = (text, terms) => terms.some((t) => text.includes(lmNorm(t)));
  let broadHit = false;
  for (const g of scenario.guidance?.broadCues || []) {
    if (!hit(hay, g.cues || [])) continue;
    broadHit = true;
    (g.intents || []).forEach((i) => intents.add(i));
    for (const fact of g.factTerms ? scenario.facts : []) {
      if (hit(lmNorm((fact.keywords || []).join(' ')), g.factTerms)) matched.add(fact.id);
    }
  }
  const answerable = (f) =>
    !revealed.has(f.id) &&
    (f.requiresFactIds || []).every((id) => revealed.has(id)) &&
    trust >= (f.minTrust || 0);
  if (broadHit && !scenario.facts.some((f) => matched.has(f.id) && answerable(f))) {
    const target = scenario.facts.find(
      (f) => answerable(f) && f.revealIntents.some((i) => intents.has(i))
    );
    if (target) matched.add(target.id);
  }
  if (!broadHit && intents.size === 0 && classification.intents.includes('vague_open')) {
    return classification;
  }
  return { ...classification, intents: [...intents], matchedFactIds: [...matched] };
}

/** 次の話題フック（hookStyle≠none。今ターン確定後の開示状況から。Director.buildTopicHook のミラー） */
function lmTopicHook(scenario, allowedFactIds) {
  if (lmBehavior(scenario).hookStyle === 'none') return null;
  const revealed = new Set(allowedFactIds);
  const next = scenario.facts.find(
    (f) => !revealed.has(f.id) && (f.requiresFactIds || []).every((id) => revealed.has(id))
  );
  if (!next) return null;
  return scenario.guidance?.hooks?.[next.id] || lmFillFog(LM_PRESETS.fallback.hookTemplate, next.fogHint);
}

/** 相手が迷っているとき担当者側から主導する一言（leadsWhenLost。Director.buildLeadWhenLost のミラー） */
function lmLeadWhenLost(scenario, allowedFactIds, utterance, trust) {
  if (!lmBehavior(scenario).leadsWhenLost) return null;
  if (!LM_CONFUSED_RE.test(String(utterance || '').normalize('NFKC'))) return null;
  const revealed = new Set(allowedFactIds);
  // いま話してもらえる（信頼度・前提を満たした）話題だけを予告する
  const next = scenario.facts.find(
    (f) =>
      !revealed.has(f.id) &&
      (f.requiresFactIds || []).every((id) => revealed.has(id)) &&
      trust >= (f.minTrust || 0)
  );
  if (!next) {
    return scenario.facts.every((f) => revealed.has(f.id))
      ? scenario.guidance?.wrapUpLead || LM_PRESETS.fallback.wrapUpLead
      : null;
  }
  return scenario.guidance?.leads?.[next.id] || lmFillFog(LM_PRESETS.fallback.leadTemplate, next.fogHint);
}

function lmSanitizeClassification(raw, scenario, utterance) {
  const factIds = new Set(scenario.facts.map((f) => f.id));
  const slipIds = new Set(scenario.slips.map((s) => s.id));
  const intents = Array.isArray(raw?.intents)
    ? [...new Set(raw.intents.filter((i) => LM_INTENTS.includes(i)))]
    : [];
  const matchedFactIds = Array.isArray(raw?.matchedFactIds)
    ? [...new Set(raw.matchedFactIds.filter((id) => factIds.has(id)))]
    : [];
  const probedSlipId =
    typeof raw?.probedSlipId === 'string' && slipIds.has(raw.probedSlipId)
      ? raw.probedSlipId
      : null;
  if (probedSlipId && !intents.includes('probe_slip')) intents.push('probe_slip');
  return {
    utterance,
    intents,
    matchedFactIds,
    probedSlipId,
    citedLineId: typeof raw?.citedLineId === 'string' ? raw.citedLineId : null,
    jargonTerms: Array.isArray(raw?.jargonTerms)
      ? raw.jargonTerms.filter((t) => typeof t === 'string').slice(0, 10)
      : [],
  };
}

/** ② 決定論ルール: 今ターンで演技LLMに渡してよい事実IDと、混ぜるべき伏線を確定する */
function lmResolveAllowed(scenario, state, classification) {
  const nextTurn = (state?.turn ?? 0) + 1;
  const trust = state?.trust ?? scenario.initialTrust ?? 50;
  const revealedBefore = new Set(state?.revealedFactIds || []);
  const revealed = new Set(revealedBefore);
  const slipRecords = Array.isArray(state?.slips) ? state.slips : [];
  const recoveredSlipIds = [];

  for (const rec of slipRecords) {
    if (rec.status !== 'open') continue;
    const slip = scenario.slips.find((s) => s.id === rec.slipId);
    if (
      slip &&
      classification.probedSlipId === slip.id &&
      nextTurn - rec.firedAtTurn <= slip.recoveryWindowTurns
    ) {
      recoveredSlipIds.push(slip.id);
      revealed.add(slip.linksFactId);
    }
  }

  const landmineFired = (scenario.landmines || []).some(
    (lm) =>
      lm.triggerIntents.some((i) => classification.intents.includes(i)) &&
      !(
        (lm.unlessFactIds || []).length > 0 &&
        lm.unlessFactIds.every((id) => revealedBefore.has(id))
      )
  );

  if (!landmineFired) {
    let count = 0;
    for (const fact of scenario.facts) {
      if (count >= 2) break;
      if (revealed.has(fact.id)) continue;
      const ok =
        (fact.requiresFactIds || []).every((id) => revealedBefore.has(id)) &&
        trust >= (fact.minTrust || 0) &&
        classification.matchedFactIds.includes(fact.id) &&
        fact.revealIntents.some((i) => classification.intents.includes(i));
      if (ok) {
        revealed.add(fact.id);
        count += 1;
      }
    }
  }

  const fired = new Set(slipRecords.map((s) => s.slipId));
  const dueSlip =
    scenario.slips.find((slip) => {
      if (fired.has(slip.id) || revealed.has(slip.linksFactId)) return false;
      if (slip.trigger?.type === 'turn') return nextTurn >= slip.trigger.turn;
      if (slip.trigger?.type === 'after_fact') return revealed.has(slip.trigger.factId);
      return false;
    }) || null;

  return {
    allowedFactIds: scenario.facts.filter((f) => revealed.has(f.id)).map((f) => f.id),
    recoveredSlipIds,
    dueSlip,
    landmineFired,
  };
}

/** クライアント Director が事前計算したヒント（開示済み・開示可能候補）。不正IDは捨てる。無ければ null */
function lmSanitizeDirectorHints(raw, scenario) {
  if (!raw || typeof raw !== 'object') return null;
  const ids = new Set(scenario.facts.map((f) => f.id));
  const pick = (v) => (Array.isArray(v) ? v.filter((x) => typeof x === 'string' && ids.has(x)) : []);
  return { revealedFactIds: pick(raw.revealedFactIds), eligibleFactIds: pick(raw.eligibleFactIds) };
}

function lmBuildClassifyPrompt(body, scenario, utterance) {
  const state = body.state || {};
  const openSlips = (state.slips || [])
    .filter((r) => r.status === 'open')
    .map((r) => scenario.slips.find((s) => s.id === r.slipId))
    .filter(Boolean);
  const cited = body.citedMaterialLine
    ? `「${body.citedMaterialLine.text}」（行ID: ${body.citedMaterialLine.lineId}）`
    : 'なし';
  return `あなたは商談発話の「意味抽出器」です。FDE（プレイヤー）の発話を分類し、純粋なJSONのみを返してください。クライアントの返答は書かないこと。

# 相手のプロフィール
- ${scenario.persona.name}（${scenario.persona.title}）ITリテラシー: ${scenario.persona.techLiteracy}
- 噛み砕かれていない専門用語候補: ${(scenario.jargonTerms || []).join(', ') || 'なし'}

# 意図カテゴリ（intents はこの中から該当するものだけ選ぶ。該当なしなら空配列）
${LM_INTENTS.map((i) => `- ${i}: ${LM_INTENT_GUIDE[i]}`).join('\n')}

# 事実の候補（内容は非公開。タイトルとキーワードのみ。発話が触れている事実IDを matchedFactIds に）
${scenario.facts.map((f) => `- ${f.id}: ${f.title} / keywords: ${(f.keywords || []).join(', ')}`).join('\n')}

# 未回収の伏線（発話がこれを掘り下げていれば probedSlipId に伏線IDを入れる）
${openSlips.length ? openSlips.map((s) => `- ${s.id}: 「${s.text}」 keywords: ${s.keywords.join(', ')}`).join('\n') : 'なし'}

# プレイヤーが引用した資料行
${cited}

# 判定の注意
- 音声認識ノイズ（文字間スペース・誤変換）は補正して解釈する。
- use_heavy_jargon は、専門用語を説明なしで並べた場合のみ。説明付きなら translate_jargon。
- overpromise は「〜します」「必ず」等の断言のみ。「お約束できません」「確認してから」は含めない。
${lmLearning(scenario).classification === 'broad' ? `- ${LM_PRESETS.prompt.classifyBroad}${(scenario.guidance?.broadCues || []).length ? `（この商談で拾う大枠の話題の手がかり: ${scenario.guidance.broadCues.map((g) => (g.cues || []).slice(0, 4).join('・')).join(' / ')}）` : ''}
` : ''}
# プレイヤーの発話
「${utterance}」

# 出力JSON
{"intents": ["..."], "matchedFactIds": ["..."], "probedSlipId": null, "jargonTerms": ["..."]}`;
}

function lmBuildActingPrompt(body, scenario, utterance, classification, resolved, allowedFacts) {
  const p = scenario.persona;
  const state = body.state || {};
  const recent =
    Array.isArray(body.recentExchanges) && body.recentExchanges.length > 0
      ? body.recentExchanges
          .slice(-6)
          .map(
            (ex, idx) =>
              `Turn ${idx + 1}: [FDE] 「${String(ex.playerText || '').slice(0, 140)}」 -> [あなた] 「${String(ex.clientText || '').slice(0, 160)}」`
          )
          .join('\n')
      : (state.events || [])
          .filter((e) => e.kind === 'turn' && e.utterance)
          .slice(-6)
          .map((e) => `Turn ${e.turn}: [FDE] 「${e.utterance}」`)
          .join('\n');
  const recentReplies = Array.isArray(body.recentReplies)
    ? body.recentReplies
        .slice(-4)
        .map((r) => `- ${String(r).slice(0, 120)}`)
        .join('\n')
    : '';
  const behavior = lmBehavior(scenario);
  const behaviorLines = lmBehaviorPromptLines(scenario);
  const topicHook = lmTopicHook(scenario, resolved.allowedFactIds);
  const leadWhenLost = lmLeadWhenLost(scenario, resolved.allowedFactIds, utterance, Number(resolved.trust ?? body?.state?.trust ?? 50));
  const materials = (scenario.materials || [])
    .map((m) => `■${m.title}\n${m.lines.map((l) => `  - ${l.text}`).join('\n')}`)
    .join('\n');

  return `あなたは商談ロールプレイの「クライアント演技」と「メンター囁き」を同時に担当します。純粋なJSONのみを返してください。

# あなたが演じる人物
- ${p.name}（${p.title} / ${p.department}）
- 性格: ${p.personality}
- ITリテラシー: ${p.techLiteracy}（low=専門用語が苦手 / medium=基本語は分かる / high=詳しい）
- 協力度: ${p.helpfulness}
- 答えられる領域: ${p.domainKnowledge.join(' / ')}
- 【盲点】知らない・判断できない領域: ${p.blindSpots.join(' / ')}
  → 盲点について聞かれたら、分かったふりをせず「それは私では判断できず、〇〇に確認が必要です」と正直に答える。
- 【専門用語への反応指針】${p.jargonReactionStyle}
  → 今回の発話で相手が使った専門用語: ${classification.jargonTerms.join(', ') || 'なし'} / 状況: ${resolved.landmineFired ? '専門用語の連発や早計な約束により、戸惑い・警戒している' : '通常'}

${behaviorLines.length || leadWhenLost || topicHook ? `${LM_PRESETS.prompt.header}
${behaviorLines.map((l) => `- ${l}`).join('\n')}
${leadWhenLost ? `- 【担当者からの主導】今回、相手は迷っている。返答の最後にこの一言を自然に添える（ほぼそのまま）: 「${leadWhenLost}」` : ''}
${topicHook && !leadWhenLost ? (behavior.hookStyle === 'explicit' ? `- 会話が止まらないよう、返答の最後に次の話題フックを自然に1つ添える（ほぼそのまま）: 「${topicHook}」` : `- 次の話題フック（会話が自然に続くときだけ添えてよい）: 「${topicHook}」`) : leadWhenLost || behavior.hookStyle === 'none' ? '' : '- 話題フックは今回は不要。'}

` : ''}# 絶対ルール（情報の境界）
1. 返答で語ってよい案件事実は、下の「開示許可済みの事実」だけです。ここに無い内部情報（数字・制約・本音・機密の存在など）を推測・示唆・先回りして話してはいけません。
2. 一方で、商談相手としての自然なコミュニケーション（挨拶・自己紹介・相手が名乗った名前を覚えて呼ぶ・直前の会話の流れを受ける）は人間らしく丁寧に応答し、話題を不自然にぶつ切らない。
3. 「事実」「パネル」「開示」「ゲーム」などメタ表現は禁止。
4. techLiteracy に応じて、専門用語には自然に反応する（分かったふりはしない）。

# 開示許可済みの事実（これだけが使える。クライアントの決定論Directorが確定済み。あなたが増減させてはいけない）
${resolved.hints ? `（開示済みID: ${resolved.hints.revealedFactIds.join(', ') || 'なし'} / 今回開示され得る候補ID: ${resolved.hints.eligibleFactIds.join(', ') || 'なし'}。この範囲外の事実は絶対に語らない）\n` : ''}${allowedFacts.length ? allowedFacts.map((f) => `- [${f.code}] ${f.title}: ${f.content}`).join('\n') : '（まだ何も開示されていない。挨拶・状況説明の範囲で答える）'}

# 今ターンで混ぜる「ポロッと一言」
${resolved.dueSlip ? `返答の最後に、ふと思い出したように次の一言を自然に添える（ほぼそのまま）: 「${resolved.dueSlip.text}」` : 'なし（混ぜない）'}

# 事前共有資料（双方が知っている）
${materials}

# 最近の会話
${recent || '（初手）'}
${recentReplies ? `\n# 直近のあなたの返答（言い回しを重複させない）\n${recentReplies}` : ''}

# プレイヤー（FDE）の今回の発話
「${utterance}」
（意味抽出: intents=${classification.intents.join(',') || 'なし'}）

# 出力JSON（会話の応答速度を最優先するため、reply のみ簡潔に出力する。メンター囁きはクライアント側で即時補完）
{
  "reply": {
    "speakerId": "${p.id}",
    "dialogue": "クライアントの返答（2〜3文・自然な話し言葉）",
    "expression": "neutral | guarded | sweating | impressed | angry のいずれか"
  }
}`;
}

function lmSanitizeWhisper(raw) {
  const w = raw && typeof raw === 'object' ? raw : {};
  const opts = Array.isArray(w.rephraseOptions) ? w.rephraseOptions : [];
  const pick = (style, label) => {
    const o = opts.find(
      (x) => x?.style === style && typeof x.text === 'string' && x.text.trim()
    );
    return o
      ? { style, label: String(o.label || label).slice(0, 20), text: String(o.text).slice(0, 220) }
      : null;
  };
  return {
    clientImpression: String(w.clientImpression || '').slice(0, 120),
    rephraseOptions: [pick('soft', 'やわらかく'), pick('structured', '構造化して')].filter(Boolean),
    ...(w.focusHint ? { focusHint: String(w.focusHint).slice(0, 120) } : {}),
  };
}

/** 未開示事実の内容が返答/囁きに漏れていないか、連続10文字一致で検査する */
function lmDetectLeak(texts, scenario, allowedFactIds) {
  const allowed = new Set(allowedFactIds);
  const joined = lmNorm(texts.join('\n'));
  const leaked = [];
  for (const fact of scenario.facts) {
    if (allowed.has(fact.id)) continue;
    const c = lmNorm(fact.content);
    for (let i = 0; i + 10 <= c.length; i += 2) {
      if (joined.includes(c.slice(i, i + 10))) {
        leaked.push(fact.id);
        break;
      }
    }
  }
  return leaked;
}

const LM_SAFE_REPLY =
  'えっと、すみません、そこはすぐにはお答えできないので、整理してからお話しさせてください。';

function appendLiveLog(kind, body, outcome) {
  try {
    mkdirSync(LM_LOG_DIR, { recursive: true });
    const scenarioId =
      String(body?.scenario?.id || 'unknown').replace(/[^A-Za-z0-9_-]/g, '_') || 'unknown';
    const entry = {
      timestamp: new Date().toISOString(),
      kind,
      scenarioId,
      turn: body?.state?.turn ?? null,
      trustBefore: body?.state?.trust ?? null,
      rawUtterance: String(body?.utterance || '').trim(),
      ok: outcome.ok,
      engine: outcome.engine ?? null,
      latencyMs: outcome.latencyMs,
      result: outcome.result ?? null,
      error: outcome.error ?? null,
    };
    appendFileSync(
      join(LM_LOG_DIR, `${localDateStamp()}_${scenarioId}.jsonl`),
      `${JSON.stringify(entry)}\n`,
      'utf8'
    );
  } catch (logErr) {
    console.warn(
      `[live-meeting] log write failed: ${logErr instanceof Error ? logErr.message : logErr}`
    );
  }
}

/**
 * ステージ入室時のバックグラウンド先読み用プロンプト。
 * ペルソナ設定・絶対ルール・事前共有資料だけを先に常駐ワーカーへ読み込ませ、
 * 1ターン目の発言から即座に差分プロンプト（& Prompt Cache ヒット）で応答できるようにする。
 */
function lmBuildSessionInitPrompt(scenario) {
  const p = scenario.persona;
  const behaviorLines = lmBehaviorPromptLines(scenario);
  const materials = (scenario.materials || [])
    .map((m) => `■${m.title}\n${m.lines.map((l) => `  - ${l.text}`).join('\n')}`)
    .join('\n');

  return `これから商談ロールプレイを開始します。まず以下のクライアント設定・情報境界ルール・事前共有資料を記憶してください。次のメッセージからFDE（プレイヤー）の発話が届きます。ここでは内容を理解したことの合図として {"ready":true} のみを返してください。

# あなたが演じる人物
- ${p.name}（${p.title} / ${p.department}）
- 性格: ${p.personality}
- ITリテラシー: ${p.techLiteracy}（low=専門用語が苦手 / medium=基本語は分かる / high=詳しい）
- 協力度: ${p.helpfulness}
- 答えられる領域: ${p.domainKnowledge.join(' / ')}
- 【盲点】知らない・判断できない領域: ${p.blindSpots.join(' / ')}
  → 盲点について聞かれたら、分かったふりをせず「それは私では判断できず、〇〇に確認が必要です」と正直に答える。
- 【専門用語への反応指針】${p.jargonReactionStyle}
${behaviorLines.length ? `\n${LM_PRESETS.prompt.header}\n${behaviorLines.map((l) => `- ${l}`).join('\n')}` : ''}

# 絶対ルール（情報の境界）
1. 返答で語ってよい案件事実は、各ターンで「開示許可」として提示された事実だけです。ここに無い内部情報（数字・制約・本音・機密など）を推測・先回りして話してはいけません。
2. 一方で、商談相手としての自然なコミュニケーション（挨拶・自己紹介・相手が名乗った名前を覚えて呼ぶ・直前の会話の流れを受ける）は人間らしく丁寧に応答し、話題を不自然にぶつ切らない。
3. 「事実」「パネル」「開示」「ゲーム」などメタ表現は禁止。
4. 日本語で2〜3文の自然な話し言葉で答え、毎ターン純粋なJSONのみを返す。

# 事前共有資料（双方が知っている）
${materials}

# 出力JSON
{"ready":true}`;
}

/**
 * 同一商談セッションの2ターン目以降に送る超軽量差分プロンプト。
 * ペルソナ設定・事前資料・絶対ルールは初回ターンで既にセッション文脈に入っているため再送せず、
 * 今回の発話・増分の許可事実・話題フック/伏線だけを渡す（会話の自然な繋がり＋Prefill大幅短縮）。
 */
function lmBuildDeltaActingPrompt(
  body,
  scenario,
  utterance,
  classification,
  resolved,
  allowedFacts,
  alreadySentFactIds
) {
  const p = scenario.persona;
  const behavior = lmBehavior(scenario);
  const topicHook = lmTopicHook(scenario, resolved.allowedFactIds);
  const leadWhenLost = lmLeadWhenLost(
    scenario,
    resolved.allowedFactIds,
    utterance,
    Number(resolved.trust ?? body?.state?.trust ?? 50)
  );
  const newlyAllowed = allowedFacts.filter((f) => !alreadySentFactIds.has(f.id));
  const hookLine = leadWhenLost
    ? `- 【担当者からの主導】相手は迷っている。返答の最後に自然に添える: 「${leadWhenLost}」`
    : topicHook
      ? behavior.hookStyle === 'explicit'
        ? `- 次の話題フックを返答の最後に自然に1つ添える: 「${topicHook}」`
        : `- 次の話題フック（自然なときだけ添えてよい）: 「${topicHook}」`
      : '';

  return `同じ商談の続きです。これまでの会話の流れ（相手が名乗った名前や直前のやり取りを含む）と最初にお伝えしたペルソナ・情報境界ルールを引き継ぎ、今回のFDE発話へ2〜3文の自然な話し言葉で応答し、純粋なJSONのみを返してください。挨拶・自己紹介・名前確認などの自然な会話には人間らしく応じ、未開示の案件事実・数字だけを話さないこと。

# 今回のFDE発話
「${utterance}」
（intents=${classification.intents.join(',') || 'なし'} / 専門用語=${classification.jargonTerms.join(',') || 'なし'} / 状況=${resolved.landmineFired ? '専門用語連発や早計な約束により戸惑い・警戒している' : '通常'}）

# 開示許可の境界（この範囲外の事実は語らない）
- 現在の開示許可ID: ${resolved.allowedFactIds.join(', ') || 'なし'}
${newlyAllowed.length ? newlyAllowed.map((f) => `- 【今回新たに開示許可】[${f.code}] ${f.title}: ${f.content}`).join('\n') : '- 今回新たに追加された事実なし（既に開示許可済みの事実と事前資料の範囲で自然に答える）'}
${resolved.dueSlip ? `- 【ポロッと一言】返答の最後に自然に添える: 「${resolved.dueSlip.text}」` : ''}
${hookLine}

# 出力JSON
{"reply":{"speakerId":"${p.id}","dialogue":"クライアントの返答（2〜3文・自然な話し言葉）","expression":"neutral | guarded | sweating | impressed | angry"}}`;
}

async function handleLiveMeetingTurn(body, opts = {}) {
  const scenario = body?.scenario;
  if (!lmValidateScenario(scenario)) throw lmBadRequest('scenario is required');
  const rawUtterance = String(body?.utterance || '').trim();
  if (!rawUtterance) throw lmBadRequest('utterance is required');
  const utterance = normalizeVoiceUtterance(rawUtterance);
  const state = body.state || {};
  const sessionKey =
    typeof body.sessionKey === 'string' && body.sessionKey.trim()
      ? body.sessionKey.trim().slice(0, 120)
      : null;

  // ① 意味抽出（クライアントが分類済みならLLM呼び出しを省略 → 全体で1回）
  const classifyStart = Date.now();
  let engine = null;
  let classification;
  if (body.classification && Array.isArray(body.classification.intents)) {
    classification = lmSanitizeClassification(body.classification, scenario, utterance);
  } else {
    // 演技セッションを汚さないよう、分類LLMは独立単発プロセスで実行
    const out = await callLocalLlm(
      lmBuildClassifyPrompt(body, scenario, utterance),
      body.engine,
      undefined,
      { isolated: true }
    );
    engine = out.engine;
    classification = lmSanitizeClassification(out.parsed, scenario, utterance);
  }
  const classifyMs = Date.now() - classifyStart;

  // ②-0 学習支援 broad なら判定を緩和（素直な大枠の質問を拾い、完全な丸投げだけ vague_open）
  const directorStart = Date.now();
  classification = lmRelaxForLearning(scenario, state, classification);

  // ② 許可事実の確定。正本はクライアント Director（ADR-0022）。directorHints があれば
  //    「開示済み ∪ 今ターン開示され得る(eligible)」の外は絶対に演技LLMへ渡さない（lmResolveAllowed は後方互換の下限）
  const resolved = lmResolveAllowed(scenario, state, classification);
  const hints = lmSanitizeDirectorHints(body.directorHints, scenario);
  if (hints) {
    const cap = new Set([...hints.revealedFactIds, ...hints.eligibleFactIds]);
    resolved.allowedFactIds = resolved.allowedFactIds.filter((id) => cap.has(id));
  }
  resolved.hints = hints;
  const allowedFacts = scenario.facts.filter((f) => resolved.allowedFactIds.includes(f.id));
  const directorMs = Date.now() - directorStart;

  // 迷ったら主導する人格の丸投げ時は固定案内で差し替えるため、ストリーミング送信は抑止する
  // ただし挨拶・自己紹介・名前確認などの自然な会話はぶつ切らずLLMに自然応答させる
  const isConversationalSmalltalk =
    /(はじめまして|初めまして|よろしく|申します|といいます|と言います|名前|お名前|こんにちは|こんばんは|おはよう|お疲れ|ありがとう|覚えて|聞こえ)/.test(
      utterance
    );
  const willOverrideNavigation =
    Boolean(lmNavigationReply(scenario)) &&
    classification.intents.length === 1 &&
    classification.intents[0] === 'vague_open' &&
    !isConversationalSmalltalk;

  // ③ 商談セッション再利用可否を判定（同一商談2ターン目以降のみ差分プロンプト）
  const canReuse = Boolean(
    sessionKey && claudeWorker && claudeWorker.canReuseSession(sessionKey)
  );
  const alreadySentFactIds = canReuse ? claudeWorker.getSentFactIds(sessionKey) : new Set();
  const actingPrompt = canReuse
    ? lmBuildDeltaActingPrompt(
        body,
        scenario,
        utterance,
        classification,
        resolved,
        allowedFacts,
        alreadySentFactIds
      )
    : lmBuildActingPrompt(body, scenario, utterance, classification, resolved, allowedFacts);

  let rawAcc = '';
  let emittedDialogue = '';
  const actingStart = Date.now();
  let actingTtftMs = null;
  const onActingDelta =
    typeof opts.onDialogueDelta === 'function' && !willOverrideNavigation
      ? (textDelta) => {
          rawAcc += textDelta;
          const extracted = extractStreamingDialogue(rawAcc);
          if (extracted.length > emittedDialogue.length) {
            if (actingTtftMs === null) actingTtftMs = Date.now() - actingStart;
            const delta = extracted.slice(emittedDialogue.length);
            emittedDialogue = extracted;
            opts.onDialogueDelta(delta, emittedDialogue);
          }
        }
      : undefined;

  const acting = await callLocalLlm(actingPrompt, body.engine, onActingDelta, {
    sessionKey,
    isSessionInit: !canReuse,
    allowedFactIds: resolved.allowedFactIds,
  });
  const actingTotalMs = Date.now() - actingStart;
  engine = engine ? `${engine}+${acting.engine}` : acting.engine;

  const reply = acting.parsed?.reply || {};
  const rawDialogueBeforeGuard = String(reply.dialogue || '').trim();
  let dialogue = rawDialogueBeforeGuard;
  const whisper = lmSanitizeWhisper(acting.parsed?.whisper);
  const leakStart = Date.now();
  const leaked = lmDetectLeak(
    [
      dialogue,
      whisper.clientImpression,
      whisper.focusHint || '',
      ...whisper.rephraseOptions.map((o) => o.text),
    ],
    scenario,
    resolved.allowedFactIds
  );
  const leakGuardMs = Date.now() - leakStart;
  const leakGuard = { triggered: leaked.length > 0, factIds: leaked };
  if (leakGuard.triggered) {
    dialogue = LM_SAFE_REPLY;
    whisper.rephraseOptions = [];
    delete whisper.focusHint;
  }
  if (!dialogue) dialogue = LM_SAFE_REPLY;
  // 迷ったら主導する人格（leadsWhenLost）の丸投げは、LLMの出来に関わらず決定論の優しい案内を返す
  // ただし挨拶・自己紹介・名前確認などの自然な会話は上書きしない
  const navigationReply = lmNavigationReply(scenario);
  if (
    navigationReply &&
    classification.intents.length === 1 &&
    classification.intents[0] === 'vague_open' &&
    !isConversationalSmalltalk
  ) {
    dialogue = navigationReply;
  }

  const serverTiming = {
    classifyMs,
    directorMs,
    actingTtftMs,
    actingTotalMs,
    leakGuardMs,
    sessionReused: canReuse,
    promptChars: actingPrompt.length,
  };
  const harnessDebug = {
    allowedFactIds: resolved.allowedFactIds,
    eligibleFactIds: hints?.eligibleFactIds ?? [],
    revealedFactIds: hints?.revealedFactIds ?? [],
    rawDialogueBeforeGuard,
    leakGuard,
    sessionKey,
    sessionReused: canReuse,
    promptChars: actingPrompt.length,
  };

  return {
    engine,
    result: {
      classification,
      allowedFactIds: resolved.allowedFactIds,
      recoveredSlipIds: resolved.recoveredSlipIds,
      dueSlipId: resolved.dueSlip ? resolved.dueSlip.id : null,
      reply: {
        speakerId: scenario.persona.id,
        dialogue,
        expression: LM_VALID_EXPRESSIONS.has(reply.expression) ? reply.expression : 'neutral',
      },
      whisper,
      leakGuard,
      serverTiming,
      harnessDebug,
    },
  };
}

/**
 * クライアント Director が確定した recapDecision を検証・正規化する（ADR-0022）。
 * 無ければ null（後方互換: 旧クライアントのみ。標準経路ではクライアント確定結果をそのまま尊重する）
 */
function lmSanitizeRecapDecision(raw, scenario) {
  if (!raw || typeof raw !== 'object' || typeof raw.agreed !== 'boolean') return null;
  const topicIds = new Set(scenario.closing.requiredTopics.map((t) => t.id));
  const ids = (v) => (Array.isArray(v) ? [...new Set(v.filter((x) => topicIds.has(x)))] : []);
  const strs = (v, n) =>
    Array.isArray(v) ? v.filter((x) => typeof x === 'string').map((x) => x.slice(0, 200)).slice(0, n) : [];
  return {
    agreed: raw.agreed,
    coveredTopicIds: ids(raw.coveredTopicIds),
    matchedTopicIds: ids(raw.matchedTopicIds),
    missingTopicIds: ids(raw.missingTopicIds),
    missingMandatoryTopicIds: ids(raw.missingMandatoryTopicIds),
    negatedTopicIds: ids(raw.negatedTopicIds),
    ungroundedTopicIds: ids(raw.ungroundedTopicIds),
    violatedPromises: strs(raw.violatedPromises, 10).filter((p) => scenario.closing.forbiddenPromises.includes(p)),
    objections: strs(raw.objections, 10),
  };
}

/** recapDecision が無い旧クライアント向けの最小フォールバック（合否の再計算はせず、論点キーワード一致のみ） */
function lmLegacyRecapDecision(scenario, utterance) {
  const spec = scenario.closing;
  const hay = lmNorm(utterance);
  const covered = spec.requiredTopics
    .filter((t) => t.keywords.filter((k) => hay.includes(lmNorm(k))).length >= Math.min(2, t.keywords.length))
    .map((t) => t.id);
  const missing = spec.requiredTopics.map((t) => t.id).filter((id) => !covered.includes(id));
  const missingMandatory = spec.requiredTopics.filter((t) => t.mandatory && missing.includes(t.id)).map((t) => t.id);
  return {
    agreed: missingMandatory.length === 0 && covered.length >= spec.passTopicCount,
    coveredTopicIds: covered,
    matchedTopicIds: covered,
    missingTopicIds: missing,
    missingMandatoryTopicIds: missingMandatory,
    negatedTopicIds: [],
    ungroundedTopicIds: [],
    violatedPromises: [],
    objections: missing.map(
      (id) => `「${spec.requiredTopics.find((t) => t.id === id)?.label}」の整理がまだ足りません`
    ),
  };
}

/** リキャップ: クライアントが確定した合否に100%従う演技（セリフ・講評）だけを生成する */
function lmBuildRecapPrompt(scenario, utterance, allowedFacts, decision) {
  const spec = scenario.closing;
  const label = (id) => spec.requiredTopics.find((t) => t.id === id)?.label ?? id;
  const list = (ids) => (ids.length ? ids.map(label).join('、') : 'なし');
  return `あなたは商談の口頭リキャップに応じる「クライアント役」と「メンター講評」を担当します。純粋なJSONのみを返してください。
合否の判定は既に確定しています。あなたは判定を変えず、確定結果に沿った自然なセリフと講評を書くだけです。

# クライアント
${scenario.persona.name}（${scenario.persona.title}）／ITリテラシー: ${scenario.persona.techLiteracy}／盲点: ${scenario.persona.blindSpots.join(' / ')}

# 確定した判定（変更・再解釈禁止）
- 合意: ${decision.agreed ? 'する（合意の返答を書く）' : 'しない（異議の返答を書く）'}
- 述べられた論点: ${list(decision.coveredTopicIds)}
- 不足している必須論点: ${list(decision.missingMandatoryTopicIds)}
- 不足している論点（全体）: ${list(decision.missingTopicIds)}
- 「決めない・やらない」と否定されてしまった論点: ${list(decision.negatedTopicIds)}
- まだ相手から聞いていない（根拠のない）論点: ${list(decision.ungroundedTopicIds)}
- 未確認のまま約束されたNG約束: ${decision.violatedPromises.length ? decision.violatedPromises.join(' / ') : 'なし'}
- 伝えるべき異議: ${decision.objections.length ? decision.objections.join(' / ') : 'なし'}

# 返答ルール
- 合意=する → clientReply は合意の一言（1〜2文）。異議は出さない。
- 合意=しない → clientReply は上の「伝えるべき異議」に沿って穏やかに指摘し、直して再提示を求める（2文程度）。合意するような言い方は禁止。
- 上に書かれていない論点・数字・本音を新たに出さない。下の「既に話した事実」の範囲だけ。

# クライアントが既に話した事実（これ以外の新情報は返答に出さない）
${allowedFacts.map((f) => `- ${f.title}: ${f.content}`).join('\n') || '（なし）'}

# プレイヤーの口頭リキャップ
「${utterance}」

# 出力JSON
{
  "clientReply": "確定した合否に沿ったクライアントの一言",
  "mentorComment": "メンターの講評（2文以内。確定結果に沿う。未開示の答えは言わない）"
}`;
}

async function handleLiveMeetingRecap(body) {
  const scenario = body?.scenario;
  if (!lmValidateScenario(scenario) || !scenario.closing) {
    throw lmBadRequest('scenario with closing spec is required');
  }
  const rawUtterance = String(body?.utterance || '').trim();
  if (!rawUtterance) throw lmBadRequest('utterance is required');
  const utterance = normalizeVoiceUtterance(rawUtterance);
  const revealed = new Set(body?.state?.revealedFactIds || []);
  const allowedFacts = scenario.facts.filter((f) => revealed.has(f.id));

  // クライアント確定の recapDecision が正本。サーバーは合否を再計算しない
  const given = lmSanitizeRecapDecision(body?.recapDecision, scenario);
  const decision = given ?? lmLegacyRecapDecision(scenario, utterance);

  let engine = 'offline-fallback';
  let llm = null;
  try {
    const out = await callLocalLlm(lmBuildRecapPrompt(scenario, utterance, allowedFacts, decision), body.engine);
    engine = out.engine;
    llm = out.parsed;
  } catch (err) {
    console.warn(
      `[live-meeting] recap LLM failed, offline fallback: ${err instanceof Error ? err.message : err}`
    );
  }

  const { agreed } = decision;
  const defaultAgree = 'はい、その整理でお願いします。私の理解とも合っています。';
  const defaultObjection = `ちょっと待ってください。${decision.objections[0] || ''}。直した形でもう一度まとめていただけますか？`;
  const rawReply = String(llm?.clientReply || (agreed ? defaultAgree : defaultObjection));
  const mentorComment = String(llm?.mentorComment || '').slice(0, 240);

  const leaked = lmDetectLeak([rawReply, mentorComment], scenario, [...revealed]);
  const leakGuard = { triggered: leaked.length > 0, factIds: leaked };
  return {
    engine,
    result: {
      // 判定はクライアント確定値のエコー（合否・論点・異議はサーバーでは一切変えない）
      agreed,
      coveredTopicIds: decision.coveredTopicIds,
      missingTopicIds: decision.missingTopicIds,
      violatedPromises: decision.violatedPromises,
      objectionPoints: decision.objections,
      decisionSource: given ? 'client' : 'legacy-fallback',
      clientReply: leakGuard.triggered ? (agreed ? defaultAgree : defaultObjection) : rawReply,
      mentorComment: leakGuard.triggered ? '' : mentorComment,
      leakGuard,
    },
  };
}

/** メンター囁き専用の独立非同期生成（商談の claudeWorker セッションには一切触れず並列実行） */
async function handleLiveMeetingMentorHint(body) {
  const utterance = typeof body?.utterance === 'string' ? body.utterance.trim() : '';
  const clientDialogue = typeof body?.clientDialogue === 'string' ? body.clientDialogue.trim() : '';
  if (!utterance) throw lmBadRequest('utterance is required');
  const persona = body?.persona || {};
  const unconfirmedSlots = Array.isArray(body?.unconfirmedSlots) ? body.unconfirmedSlots : [];
  const openSlips = Array.isArray(body?.openSlips) ? body.openSlips : [];

  const slotLines =
    unconfirmedSlots.length > 0
      ? unconfirmedSlots
          .slice(0, 4)
          .map((s) => `- ${s.label}${s.goal ? '（必須）' : ''}${s.sample ? ` / 参考例: ${s.sample}` : ''}`)
          .join('\n')
      : '- 主要枠はほぼ確認済み（合意のまとめ・認識合わせへ）';
  const slipLines = openSlips.length > 0 ? openSlips.map((t) => `- 「${t}」`).join('\n') : 'なし';

  const prompt = `あなたはFDE（現場に入り込んで要件定義するプロエンジニア）の専属メンターです。
商談の直前1往復を見て、プレイヤーの質問力を高める実践的なフィードバックと「次に投げると効果的な具体的な質問案」を提案してください。
【厳守】まだ相手が話していない内部事実を捏造・ネタバレしないこと。

# 相手プロフィール
- ${persona.name || 'クライアント'}（${persona.department || ''} ${persona.title || ''}）
- 現在の信頼度: ${body?.trust ?? 50}/100（ターン ${body?.turn ?? 1}/${body?.maxTurns ?? 12}）

# 直前の1往復
- プレイヤーの発話: 「${utterance}」
- 相手の返答: 「${clientDialogue}」

# まだ確認できていない重要枠
${slotLines}

# 相手の未回収の気になる一言（伏線）
${slipLines}

# 出力形式（純粋なJSONのみ。前後に説明やコードフェンスを絶対に付けない）
{
  "clientImpression": "相手が今どう受け止めたか（1文・50字以内）",
  "rephraseOptions": [
    { "style": "soft", "text": "直前のプレイヤー発話を柔らかく共感型に言い換えた自然な話し言葉（1〜2文）" },
    { "style": "structured", "text": "直前のプレイヤー発話を切り分け・構造化して聞きやすく言い換えた話し言葉（1〜2文）" }
  ],
  "nextQuestions": [
    { "slotLabel": "狙う枠名（例: 数値・KPI / 伏線の深掘り）", "text": "次にそのまま投げて使える自然な話し言葉の質問（1〜2文）", "reason": "なぜ今この質問が効くかの理由（1文・50字以内）" },
    { "slotLabel": "狙う枠名", "text": "もう1つの切り口の具体的な質問（1〜2文）", "reason": "なぜ効くかの理由（1文・50字以内）" }
  ],
  "focusHint": "次の1手で意識すべき観点（1文・50字以内）"
}`;

  let rawOut = '';
  let engine = 'offline';
  if (CLAUDE_BIN) {
    rawOut = await runCli(CLAUDE_BIN, CLAUDE_FAST_ARGS, prompt, { cwd: tmpdir() });
    engine = `claude:${CLAUDE_MODEL}`;
  } else if (CODEX_BIN) {
    rawOut = await runCli(CODEX_BIN, ['exec', '--skip-git-repo-check', '-'], prompt);
    engine = 'codex';
  } else {
    throw new Error('No local LLM CLI available for mentor hint');
  }
  const parsed = extractJsonObject(rawOut);
  return { engine, result: parsed };
}

/** 商談終了後の最終総評（良かった点・悪かった点・今後のアクション）を会話ログ全体から独立非同期生成 */
async function handleLiveMeetingReviewFeedback(body) {
  const exchanges = Array.isArray(body?.exchanges) ? body.exchanges : [];
  if (exchanges.length === 0) throw lmBadRequest('exchanges is required');
  const persona = body?.persona || {};
  const boardSummary = Array.isArray(body?.boardSummary) ? body.boardSummary : [];

  const boardLines =
    boardSummary.length > 0
      ? boardSummary.map((b) => `- ${b.label}${b.goal ? '（必須）' : ''}: ${b.status}`).join('\n')
      : '- 情報なし';
  const logLines = exchanges
    .slice(-12)
    .map(
      (ex) =>
        `Turn ${ex.turn}:\n  プレイヤー(FDE): ${String(ex.playerText || '').slice(0, 220)}\n  相手(${persona.name || 'クライアント'}): ${String(ex.clientText || '').slice(0, 260)}`
    )
    .join('\n');

  const prompt = `あなたはFDE（現場に入り込んで要件定義するプロエンジニア）の専属メンターです。
終了した商談の会話ログ全体を読み、「良かった点」「悪かった点・もったいなかった点」「次回や実務にすぐ活かせる具体的な改善アクション」を、実際のやり取り（Turn番号や具体的な発言内容）を引用しつつフィードバックしてください。

# 案件・結果サマリー
- 案件: ${body?.scenarioTitle || 'ライブ商談'}
- 相手: ${persona.name || 'クライアント'}（${persona.department || ''} ${persona.title || ''}）
- 評価: ランク ${body?.rank || '-'}（${body?.score ?? 0}点） / 合意: ${body?.agreed ? '成立' : '未成立'}

# 確認枠の到達状況
${boardLines}

# 会話ログ全体
${logLines}

# 出力形式（純粋なJSONのみ。前後に説明やコードフェンスを絶対に付けない）
{
  "overallHeadline": "この商談全体の流れを一言で振り返る総評（1文・60字以内）",
  "goodPoints": [
    "実際のやり取り（Turn番号や聞き方）に触れた良かった点（1〜2文）",
    "良かった点2（1〜2文）"
  ],
  "badPoints": [
    "実際のやり取りで悪かった点・もったいなかった点・抜けていた観点（1〜2文）",
    "悪かった点・課題2（1〜2文）"
  ],
  "nextTips": [
    "次回や実務でそのまま使える具体的な言い回し・行動アクション（1〜2文）",
    "改善アクション2（1〜2文）"
  ]
}`;

  let rawOut = '';
  let engine = 'offline';
  if (CLAUDE_BIN) {
    rawOut = await runCli(CLAUDE_BIN, CLAUDE_FAST_ARGS, prompt, { cwd: tmpdir() });
    engine = `claude:${CLAUDE_MODEL}`;
  } else if (CODEX_BIN) {
    rawOut = await runCli(CODEX_BIN, ['exec', '--skip-git-repo-check', '-'], prompt);
    engine = 'codex';
  } else {
    throw new Error('No local LLM CLI available for review feedback');
  }
  const parsed = extractJsonObject(rawOut);
  return { engine, result: parsed };
}

/** 沈黙: LLM不要の決定論。未発火の伏線 → 締め催促 → 逆質問（Director の handleSilenceTrigger のミラー） */
function handleLiveMeetingSilence(body) {
  const scenario = body?.scenario;
  if (!lmValidateScenario(scenario)) throw lmBadRequest('scenario is required');
  const state = body.state || {};
  const revealed = new Set(state.revealedFactIds || []);
  const fired = new Set((state.slips || []).map((s) => s.slipId));
  const n = state.silenceCount || 0;
  const turn = state.turn || 0;

  const candidates = scenario.slips.filter((s) => !fired.has(s.id) && !revealed.has(s.linksFactId));
  const slip =
    candidates.find((s) => s.trigger?.type === 'silence') ||
    candidates.find((s) => s.trigger?.type === 'after_fact' && revealed.has(s.trigger.factId)) ||
    candidates
      .filter((s) => s.trigger?.type === 'turn')
      .sort((a, b) => a.trigger.turn - b.trigger.turn)[0];

  if (slip) {
    return { kind: 'slip', speakerId: slip.speakerId, text: slip.text, slipId: slip.id };
  }
  const nudges = scenario.silence?.closingNudges || [];
  const nudgeTime =
    revealed.size >= scenario.facts.length - 1 || turn >= (scenario.maxTurns || 12) - 2;
  if (nudgeTime && nudges.length) {
    return { kind: 'closing_nudge', speakerId: scenario.persona.id, text: nudges[n % nudges.length] };
  }
  const qs = scenario.silence?.counterQuestions || [];
  return {
    kind: 'counter_question',
    speakerId: scenario.persona.id,
    text: qs.length ? qs[n % qs.length] : 'どう進めましょうか？',
  };
}

async function routeLiveMeeting(req, res, pathname) {
  const startedAt = Date.now();
  let body = null;
  const kind = pathname.endsWith('/turn') ? 'turn' : pathname.endsWith('/recap') ? 'recap' : 'silence';
  try {
    body = await readJsonBody(req);
    if (kind === 'silence') {
      const result = handleLiveMeetingSilence(body);
      sendJson(
        res,
        200,
        { ok: true, engine: 'offline', latencyMs: Date.now() - startedAt, result },
        req
      );
      return;
    }
    const out =
      kind === 'turn' ? await handleLiveMeetingTurn(body) : await handleLiveMeetingRecap(body);
    const latencyMs = Date.now() - startedAt;
    appendLiveLog(kind, body, { ok: true, engine: out.engine, latencyMs, result: out.result });
    sendJson(res, 200, { ok: true, engine: out.engine, latencyMs, result: out.result }, req);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    const status = err && typeof err === 'object' && err.status === 400 ? 400 : 502;
    if (body && kind !== 'silence') {
      appendLiveLog(kind, body, { ok: false, latencyMs: Date.now() - startedAt, error: message });
    }
    sendJson(res, status, { ok: false, error: message, latencyMs: Date.now() - startedAt }, req);
  }
}

async function routeLiveMeetingTurnStream(req, res) {
  const allowedOrigin = resolveAllowedOrigin(req);
  if (!allowedOrigin) {
    res.writeHead(403, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ ok: false, error: 'Forbidden origin' }));
    return;
  }

  const startedAt = Date.now();
  let body = null;
  try {
    body = await readJsonBody(req);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    sendJson(res, 400, { ok: false, error: message, latencyMs: Date.now() - startedAt }, req);
    return;
  }

  res.writeHead(200, {
    'Content-Type': 'text/event-stream; charset=utf-8',
    'Cache-Control': 'no-cache, no-transform',
    Connection: 'keep-alive',
    'X-Accel-Buffering': 'no',
    'Access-Control-Allow-Origin': allowedOrigin,
    Vary: 'Origin',
  });

  const writeSse = (event, data) => {
    if (res.writableEnded) return;
    res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
  };

  let ttftMs = null;
  try {
    const out = await handleLiveMeetingTurn(body, {
      onDialogueDelta: (delta, dialogue) => {
        if (ttftMs === null) ttftMs = Date.now() - startedAt;
        writeSse('delta', { delta, dialogue, ttftMs });
      },
    });
    const latencyMs = Date.now() - startedAt;
    appendLiveLog('turn', body, { ok: true, engine: out.engine, latencyMs, result: out.result });
    writeSse('done', {
      ok: true,
      engine: out.engine,
      latencyMs,
      ttftMs,
      result: out.result,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    if (body) {
      appendLiveLog('turn', body, { ok: false, latencyMs: Date.now() - startedAt, error: message });
    }
    writeSse('error', { ok: false, error: message, latencyMs: Date.now() - startedAt });
  } finally {
    if (!res.writableEnded) res.end();
  }
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    const allowedOrigin = resolveAllowedOrigin(req);
    if (!allowedOrigin) {
      res.writeHead(403);
      res.end();
      return;
    }
    res.writeHead(204, {
      'Access-Control-Allow-Origin': allowedOrigin,
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      Vary: 'Origin',
    });
    res.end();
    return;
  }

  const url = new URL(req.url || '/', `http://${HOST}:${PORT}`);

  if (req.method === 'GET' && url.pathname === '/api/ai-hearing/health') {
    sendJson(
      res,
      200,
      {
        ok: Boolean(CLAUDE_BIN || CODEX_BIN),
        engine:
          DEFAULT_ENGINE === 'codex' && CODEX_BIN
            ? 'codex'
            : CLAUDE_BIN
              ? `claude:${CLAUDE_MODEL}`
              : CODEX_BIN
                ? 'codex'
                : 'none',
        claudeAvailable: Boolean(CLAUDE_BIN),
        codexAvailable: Boolean(CODEX_BIN),
        port: PORT,
        logDir: LOG_DIR_REL,
      },
      req
    );
    return;
  }

  if (req.method === 'POST' && url.pathname === '/api/ai-hearing/turn') {
    const startedAt = Date.now();
    let body = null;
    try {
      body = await readJsonBody(req);
      const utterance = String(body?.utterance || '').trim();
      if (!utterance) {
        sendJson(res, 400, { ok: false, error: 'utterance is required' }, req);
        return;
      }

      const prompt = buildStrictHearingPrompt(body);
      const { engine, parsed } = await callLocalLlm(prompt, body?.engine);
      appendTurnLog(body, {
        ok: true,
        engine,
        latencyMs: Date.now() - startedAt,
        result: parsed,
      });
      sendJson(
        res,
        200,
        {
          ok: true,
          engine,
          latencyMs: Date.now() - startedAt,
          result: parsed,
        },
        req
      );
    } catch (err) {
      if (body) {
        appendTurnLog(body, {
          ok: false,
          latencyMs: Date.now() - startedAt,
          error: err instanceof Error ? err.message : String(err),
        });
      }
      sendJson(
        res,
        502,
        {
          ok: false,
          error: err instanceof Error ? err.message : String(err),
          latencyMs: Date.now() - startedAt,
        },
        req
      );
    }
    return;
  }

  if (req.method === 'POST' && url.pathname === '/api/live-meeting/session-init') {
    const startedAt = Date.now();
    try {
      const body = await readJsonBody(req);
      const scenario = body?.scenario;
      const sessionKey =
        typeof body?.sessionKey === 'string' && body.sessionKey.trim()
          ? body.sessionKey.trim().slice(0, 120)
          : null;
      if (!lmValidateScenario(scenario) || !sessionKey) {
        sendJson(res, 400, { ok: false, error: 'scenario and sessionKey are required' }, req);
        return;
      }
      if (claudeWorker && !claudeWorker.canReuseSession(sessionKey)) {
        const initPrompt = lmBuildSessionInitPrompt(scenario);
        await claudeWorker.ask(initPrompt, undefined, {
          sessionKey,
          isSessionInit: true,
          allowedFactIds: [],
        });
      }
      sendJson(res, 200, { ok: true, warmed: true, sessionKey, latencyMs: Date.now() - startedAt }, req);
    } catch (err) {
      sendJson(
        res,
        502,
        { ok: false, error: err instanceof Error ? err.message : String(err), latencyMs: Date.now() - startedAt },
        req
      );
    }
    return;
  }

  if (req.method === 'POST' && url.pathname === '/api/live-meeting/session-reset') {
    if (claudeWorker) claudeWorker.resetSession();
    sendJson(res, 200, { ok: true, reset: true }, req);
    return;
  }

  if (req.method === 'POST' && url.pathname === '/api/live-meeting/mentor-hint') {
    const startedAt = Date.now();
    try {
      const body = await readJsonBody(req);
      const out = await handleLiveMeetingMentorHint(body);
      sendJson(
        res,
        200,
        { ok: true, engine: out.engine, latencyMs: Date.now() - startedAt, result: out.result },
        req
      );
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      const status = err && typeof err === 'object' && err.status === 400 ? 400 : 502;
      sendJson(res, status, { ok: false, error: message, latencyMs: Date.now() - startedAt }, req);
    }
    return;
  }

  if (req.method === 'POST' && url.pathname === '/api/live-meeting/review-feedback') {
    const startedAt = Date.now();
    try {
      const body = await readJsonBody(req);
      const out = await handleLiveMeetingReviewFeedback(body);
      sendJson(
        res,
        200,
        { ok: true, engine: out.engine, latencyMs: Date.now() - startedAt, result: out.result },
        req
      );
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      const status = err && typeof err === 'object' && err.status === 400 ? 400 : 502;
      sendJson(res, status, { ok: false, error: message, latencyMs: Date.now() - startedAt }, req);
    }
    return;
  }

  if (req.method === 'POST' && url.pathname === '/api/live-meeting/turn-stream') {
    await routeLiveMeetingTurnStream(req, res);
    return;
  }

  if (
    req.method === 'POST' &&
    [
      '/api/live-meeting/turn',
      '/api/live-meeting/recap',
      '/api/live-meeting/silence',
    ].includes(url.pathname)
  ) {
    await routeLiveMeeting(req, res, url.pathname);
    return;
  }

  sendJson(res, 404, { ok: false, error: 'Not Found' }, req);
});

server.listen(PORT, HOST, () => {
  if (claudeWorker) claudeWorker.warmup();
  console.log(
    `[ai-hearing-server] listening on http://${HOST}:${PORT} (default=${DEFAULT_ENGINE}, claude=${Boolean(CLAUDE_BIN)}, model=${CLAUDE_MODEL}, warmWorker=${Boolean(claudeWorker)}, codex=${Boolean(CODEX_BIN)})`
  );
});

for (const sig of ['SIGINT', 'SIGTERM']) {
  process.on(sig, () => {
    if (claudeWorker) claudeWorker.dispose();
    process.exit(0);
  });
}
