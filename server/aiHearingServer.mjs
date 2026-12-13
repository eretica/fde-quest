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
import { appendFileSync, existsSync, mkdirSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';

const PORT = Number(process.env.AI_HEARING_PORT || 8787);
const HOST = process.env.AI_HEARING_HOST || '127.0.0.1';
const DEFAULT_ENGINE =
  process.env.AI_HEARING_ENGINE === 'codex' ? 'codex' : 'claude';
const CLAUDE_MODEL = process.env.AI_HEARING_CLAUDE_MODEL || 'sonnet';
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

function runCli(bin, args, stdinText) {
  return new Promise((resolve, reject) => {
    const child = spawn(bin, args, {
      stdio: ['pipe', 'pipe', 'pipe'],
      env: { ...process.env },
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

async function callLocalLlm(prompt, requestedEngine) {
  const preferred =
    requestedEngine === 'codex' || requestedEngine === 'claude'
      ? requestedEngine
      : DEFAULT_ENGINE;

  if (preferred === 'claude' && CLAUDE_BIN) {
    const out = await runCli(
      CLAUDE_BIN,
      ['-p', '--model', CLAUDE_MODEL, '--output-format', 'text'],
      prompt
    );
    return { engine: `claude:${CLAUDE_MODEL}`, parsed: extractJsonObject(out) };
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
    const out = await runCli(
      CLAUDE_BIN,
      ['-p', '--model', CLAUDE_MODEL, '--output-format', 'text'],
      prompt
    );
    return { engine: `claude:${CLAUDE_MODEL}`, parsed: extractJsonObject(out) };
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

  sendJson(res, 404, { ok: false, error: 'Not Found' }, req);
});

server.listen(PORT, HOST, () => {
  console.log(
    `[ai-hearing-server] listening on http://${HOST}:${PORT} (default=${DEFAULT_ENGINE}, claude=${Boolean(CLAUDE_BIN)}, codex=${Boolean(CODEX_BIN)})`
  );
});
