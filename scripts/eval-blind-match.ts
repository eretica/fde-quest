/**
 * ブラインド・カード選択診断（Blind Card-Matching Eval）
 *
 * 目的：
 * 決定論チェックやネタバレありの Judge EVAL では見逃される
 * 「初見プレイヤーが光る語句（phrase）を見たとき、本当に正解カード（effectiveCardIds）を連想できるか」
 * を、正解情報を一切隠したブラインド条件でローカル claude CLI に解かせて検出する。
 */
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ALL_COMMON_CARDS, SCENARIOS } from '@/data';
import type { CaseScenario, SkillCard } from '@/types';

const CLAUDE_BIN = existsSync('/opt/homebrew/bin/claude') ? '/opt/homebrew/bin/claude' : 'claude';

interface BlindPrediction {
  targetId: string;
  top1: string;
  top2?: string | null;
  confidence?: 'high' | 'medium' | 'low';
  note?: string;
}

interface TargetAudit {
  caseId: string;
  caseCode: string;
  statementId: string;
  targetId: string;
  speaker: string;
  phrase: string;
  statementText: string;
  effectiveCardIds: string[];
  partialCardIds: string[];
  predictedTop1: string;
  predictedTop2: string | null;
  confidence: string;
  note: string;
  verdict: 'HIT_1' | 'HIT_2' | 'PARTIAL_ONLY' | 'MISS';
}

function runClaudePrompt(prompt: string, model = 'haiku'): Promise<string> {
  return new Promise((resolve, reject) => {
    const child = spawn(CLAUDE_BIN, ['-p', '--model', model, '--output-format', 'text'], {
      stdio: ['pipe', 'pipe', 'pipe'],
      env: process.env,
    });
    let out = '';
    let err = '';
    child.stdout.on('data', (d) => {
      out += d.toString();
    });
    child.stderr.on('data', (d) => {
      err += d.toString();
    });
    child.on('error', reject);
    child.on('close', (code) => {
      if (code !== 0) {
        reject(new Error(`claude exited ${code}: ${err.slice(0, 300)}`));
        return;
      }
      resolve(out.trim());
    });
    child.stdin.write(prompt);
    child.stdin.end();
  });
}

function extractJsonArray(raw: string): BlindPrediction[] {
  const fenced = raw.match(/```(?:json)?\s*([\s\S]*?)```/);
  const body = fenced ? fenced[1].trim() : raw.trim();
  const start = body.indexOf('[');
  const end = body.lastIndexOf(']');
  if (start === -1 || end === -1 || end <= start) {
    throw new Error(`JSON配列が見つかりません: ${raw.slice(0, 200)}`);
  }
  return JSON.parse(body.slice(start, end + 1)) as BlindPrediction[];
}

function buildCaseCards(scenario: CaseScenario): SkillCard[] {
  const commonById = new Map(ALL_COMMON_CARDS.map((c) => [c.id, c]));
  const commons = scenario.commonCardIds
    .map((id) => commonById.get(id))
    .filter((c): c is SkillCard => Boolean(c));
  return [...commons, ...scenario.caseCards];
}

function buildBlindPrompt(scenario: CaseScenario, cards: SkillCard[]): string {
  const charById = new Map(scenario.characters.map((c) => [c.id, c]));
  const cardLines = cards
    .map((c) => `- ${c.id}: 「${c.name}」 — ${c.actionPreview}`)
    .join('\n');

  const targets: string[] = [];
  for (const stmt of scenario.statements) {
    const sp = charById.get(stmt.speakerId);
    const speakerLabel = sp ? `${sp.name}（${sp.title}）` : stmt.speakerId;
    for (const tgt of stmt.targets) {
      targets.push(
        JSON.stringify({
          targetId: tgt.id,
          speaker: speakerLabel,
          statement: stmt.text,
          highlightedPhrase: tgt.phrase,
        })
      );
    }
  }

  return [
    'あなたは要件定義ゲーム『FDEクエスト』の初見プレイヤーです。',
    '以下の「使える質問カード一覧」だけを見て、各発言の highlightedPhrase（光っている語句）に対して「自分が一番ぶつけたくなるカード」を1位(top1)と2位(top2)で選んでください。',
    'もしどのカードもピンとこない・違和感がある場合は confidence を "low" にし、note に「何がしっくりこないか／本来どういう切り口のカードが欲しいか」を1行で書いてください。',
    '',
    `【案件】${scenario.brief.caseCode}: ${scenario.title}`,
    '【使える質問カード一覧】',
    cardLines,
    '',
    '【各ターゲット（JSONL）】',
    ...targets,
    '',
    '【出力形式】説明文なしで、以下のJSON配列のみを出力してください。',
    '[{"targetId":"...","top1":"card_id","top2":"card_id_or_null","confidence":"high|medium|low","note":"違和感や理由を1行で"}]',
  ].join('\n');
}

async function auditCase(scenario: CaseScenario, model: string): Promise<TargetAudit[]> {
  const cards = buildCaseCards(scenario);
  const charById = new Map(scenario.characters.map((c) => [c.id, c]));
  const prompt = buildBlindPrompt(scenario, cards);
  const raw = await runClaudePrompt(prompt, model);
  const preds = extractJsonArray(raw);
  const predById = new Map(preds.map((p) => [p.targetId, p]));

  const results: TargetAudit[] = [];
  for (const stmt of scenario.statements) {
    const sp = charById.get(stmt.speakerId);
    const speaker = sp ? `${sp.name}（${sp.title}）` : stmt.speakerId;
    for (const tgt of stmt.targets) {
      const p = predById.get(tgt.id);
      const top1 = p?.top1 ?? '(none)';
      const top2 = p?.top2 ?? null;
      const partial = tgt.partialCardIds ?? [];

      let verdict: TargetAudit['verdict'] = 'MISS';
      if (tgt.effectiveCardIds.includes(top1)) verdict = 'HIT_1';
      else if (top2 && tgt.effectiveCardIds.includes(top2)) verdict = 'HIT_2';
      else if (partial.includes(top1)) verdict = 'PARTIAL_ONLY';

      results.push({
        caseId: scenario.id,
        caseCode: scenario.brief.caseCode,
        statementId: stmt.id,
        targetId: tgt.id,
        speaker,
        phrase: tgt.phrase,
        statementText: stmt.text,
        effectiveCardIds: tgt.effectiveCardIds,
        partialCardIds: partial,
        predictedTop1: top1,
        predictedTop2: top2,
        confidence: p?.confidence ?? 'unknown',
        note: p?.note ?? '',
        verdict,
      });
    }
  }
  return results;
}

export async function main(argv: string[]): Promise<number> {
  let targetCaseId: string | null = null;
  let model = 'haiku';
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--case' && argv[i + 1]) {
      targetCaseId = argv[i + 1];
      i += 1;
    } else if (argv[i] === '--model' && argv[i + 1]) {
      model = argv[i + 1];
      i += 1;
    }
  }

  const targetScenarios = targetCaseId
    ? SCENARIOS.filter((s) => s.id === targetCaseId || s.brief.caseCode === targetCaseId)
    : SCENARIOS;

  if (targetScenarios.length === 0) {
    console.error(`案件が見つかりません: ${targetCaseId}`);
    return 1;
  }

  console.log(`🔎 ブラインド・カード選択診断を開始（対象: ${targetScenarios.length} 案件 / model=${model}）...`);

  // 4並列で実行
  const allResults: TargetAudit[] = [];
  const concurrency = 4;
  for (let i = 0; i < targetScenarios.length; i += concurrency) {
    const batch = targetScenarios.slice(i, i + concurrency);
    const settled = await Promise.all(batch.map((sc) => auditCase(sc, model)));
    for (const rows of settled) allResults.push(...rows);
  }

  const total = allResults.length;
  const hit1 = allResults.filter((r) => r.verdict === 'HIT_1').length;
  const hit2 = allResults.filter((r) => r.verdict === 'HIT_2').length;
  const partialOnly = allResults.filter((r) => r.verdict === 'PARTIAL_ONLY').length;
  const miss = allResults.filter((r) => r.verdict === 'MISS').length;
  const lowConf = allResults.filter((r) => r.confidence === 'low');

  console.log('\n=== サマリ ===');
  console.log(
    `全ターゲット: ${total}件 | Top1一致: ${hit1} (${Math.round((hit1 / total) * 100)}%) | Top2一致: ${hit2} | Partial止まり: ${partialOnly} | 完全ズレ(MISS): ${miss} | 迷い(low): ${lowConf.length}`
  );

  const flagged = allResults.filter(
    (r) => r.verdict === 'MISS' || r.verdict === 'PARTIAL_ONLY' || r.confidence === 'low'
  );
  console.log(`\n=== 違和感・ズレ検出（${flagged.length}件） ===`);
  for (const r of flagged) {
    console.log(
      `[${r.verdict}${r.confidence === 'low' ? '/low' : ''}] ${r.caseCode}(${r.caseId}) ${r.targetId} 「${r.phrase}」`
    );
    console.log(
      `   予想: top1=${r.predictedTop1}, top2=${r.predictedTop2 ?? '-'} | 正解: [${r.effectiveCardIds.join(', ')}] | partial: [${r.partialCardIds.join(', ')}]`
    );
    if (r.note) console.log(`   所見: ${r.note}`);
  }

  mkdirSync(join(process.cwd(), '.ai-reports'), { recursive: true });
  const reportPath = join(process.cwd(), '.ai-reports/blind-match-latest.json');
  writeFileSync(reportPath, JSON.stringify({ total, hit1, hit2, partialOnly, miss, results: allResults }, null, 2));
  console.log(`\n📄 詳細レポート保存: ${reportPath}`);
  return 0;
}
