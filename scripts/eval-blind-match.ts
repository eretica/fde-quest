/**
 * ブラインド・カリキュラム診断（Blind Curriculum & Card-Matching Eval）
 *
 * 目的：
 * 「初見で100%当たる易しいクイズ」を目指すのではなく、FDEヒアリング教材として
 *   1. ◎ 本命納得 (HIT_1 / HIT_2): 分かっているFDE目線で筋が通るか
 *   2. 💡 意図的トラップ (TRAP_HIT): 仕込んだ badCardIds に吸い寄せられるか（初見なら良問、FDE目線なら要精査）
 *   3. △ 役割かぶり (PARTIAL_ONLY): partial止まりで本命との差が曖昧になっていないか
 *   4. 🚨 無関係カード誤誘発 (FALSE_ATTRACTION): effective/partial/bad いずれでもない無関係カードが
 *      「当たりそう」に見えて理不尽なハズレを生んでいないか（最優先の修正対象）
 * を、正解情報を隠したブラインド条件＋実手札同期（opening / full）で診断する。
 *
 * 使い方:
 *   npm run eval:blind [-- --case <id>] [-- --persona fde|novice] [-- --model haiku|sonnet]
 */
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ALL_COMMON_CARDS, SCENARIOS } from '@/data';
import type { CaseScenario, SkillCard } from '@/types';

const CLAUDE_BIN = existsSync('/opt/homebrew/bin/claude') ? '/opt/homebrew/bin/claude' : 'claude';

type EvalPersona = 'fde' | 'novice';
type CurriculumVerdict = 'HIT_1' | 'HIT_2' | 'TRAP_HIT' | 'PARTIAL_ONLY' | 'FALSE_ATTRACTION';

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
  persona: EvalPersona;
  handPhase: 'opening' | 'full';
  availableCardCount: number;
  speaker: string;
  phrase: string;
  statementText: string;
  effectiveCardIds: string[];
  partialCardIds: string[];
  badCardIds: string[];
  predictedTop1: string;
  predictedTop2: string | null;
  confidence: string;
  note: string;
  verdict: CurriculumVerdict;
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

function resolveAvailableCardsForTarget(
  scenario: CaseScenario,
  cards: SkillCard[],
  cardById: Map<string, SkillCard>,
  initiallyVisible: boolean,
  targetPanelId: string,
  effectiveCardIds: string[]
): { handPhase: 'opening' | 'full'; availableCardIds: string[] } {
  const openingCards = cards.filter((c) => !c.inspireWhen);
  const needsInspiredCard = effectiveCardIds.some((id) => Boolean(cardById.get(id)?.inspireWhen));
  if (initiallyVisible && !needsInspiredCard) {
    return { handPhase: 'opening', availableCardIds: openingCards.map((c) => c.id) };
  }
  // 真因（root_cause）の追加証言時点では、地雷パネル解放後にしかひらめかない後半カードはまだ手札にない
  const panelById = new Map(scenario.panels.map((p) => [p.id, p]));
  const targetPanel = panelById.get(targetPanelId);
  if (targetPanel?.category === 'root_cause' && !needsInspiredCard) {
    const midCards = cards.filter((c) => {
      if (!c.inspireWhen) return true;
      const reqPanels = c.inspireWhen.anyPanelIds ?? [];
      if (reqPanels.length === 0) return true;
      return reqPanels.some((pid) => panelById.get(pid)?.severity !== 'critical_landmine');
    });
    return { handPhase: 'opening', availableCardIds: midCards.map((c) => c.id) };
  }
  return { handPhase: 'full', availableCardIds: cards.map((c) => c.id) };
}

function buildBlindPrompt(scenario: CaseScenario, cards: SkillCard[], persona: EvalPersona): string {
  const charById = new Map(scenario.characters.map((c) => [c.id, c]));
  const cardById = new Map(cards.map((c) => [c.id, c]));
  const cardLines = cards
    .map((c) => {
      const risk = c.riskLevel === 'high' ? '【ハイリスク・根拠必須】' : '';
      const phase = c.inspireWhen ? '（後半ひらめき）' : '（初期手札）';
      return `- ${c.id}: 「${c.name}」${phase}${risk} — ${c.actionPreview}`;
    })
    .join('\n');

  const targets: string[] = [];
  for (const stmt of scenario.statements) {
    const sp = charById.get(stmt.speakerId);
    const speakerLabel = sp ? `${sp.name}（${sp.title}）` : stmt.speakerId;
    for (const tgt of stmt.targets) {
      const { availableCardIds } = resolveAvailableCardsForTarget(
        scenario,
        cards,
        cardById,
        stmt.initiallyVisible,
        tgt.panelId,
        tgt.effectiveCardIds
      );
      targets.push(
        JSON.stringify({
          targetId: tgt.id,
          statementPhase: stmt.initiallyVisible ? 'initial' : 'followup',
          speaker: speakerLabel,
          statement: stmt.text,
          highlightedPhrase: tgt.phrase,
          availableCardIds,
        })
      );
    }
  }

  const roleInstruction =
    persona === 'fde'
      ? [
          'あなたは実務経験豊富なFDE（Forward Deployed Engineer / 要件定義のプロ）です。',
          '商談・ヒアリングの現場で、相手の信頼を損ねずに真因と制約を引き出すプロ目線で、各発言の highlightedPhrase（光っている語句）に対して、availableCardIds の中から「まず切るべき本命カード(top1)」と「次善のカード(top2)」を選んでください。',
          '※【ハイリスク・根拠必須】カードは、相手の話をまだ聞いていない initial 発言でいきなり切ると反発を招くため、根拠が揃った場面・後半で切るのがプロの定石です。',
          '※すでに発言内に具体的な数値（件数・時間・割合等）が出ている場合は、同じ数字を重ね聞きせず、中身・目的・手順など欠けている情報を取りにいくのが定石です。',
        ]
      : [
          'あなたは要件定義ゲーム『FDEクエスト』の初見プレイヤーです。',
          '以下の「使える質問カード一覧」だけを見て、各発言の highlightedPhrase（光っている語句）に対して、availableCardIds の中から「自分が一番ぶつけたくなるカード」を1位(top1)と2位(top2)で選んでください。',
        ];

  return [
    ...roleInstruction,
    '必ず availableCardIds に含まれるカードIDのみから選んでください。',
    'もしどのカードもピンとこない・別の無関係なカードと紛らわしい場合は confidence を "low" にし、note に「実案件のFDEヒアリング教材として、この発言・語句からなぜそのカードを選んだか／何が紛らわしいか」を1行で書いてください。',
    '',
    `【案件】${scenario.brief.caseCode}: ${scenario.title}`,
    '【使える質問カード一覧】',
    cardLines,
    '',
    '【各ターゲット（JSONL）】',
    ...targets,
    '',
    '【出力形式】説明文なしで、以下のJSON配列のみを出力してください。',
    '[{"targetId":"...","top1":"card_id","top2":"card_id_or_null","confidence":"high|medium|low","note":"選定理由や教材としての所見を1行で"}]',
  ].join('\n');
}

function normalizeCardId(rawId: string | null | undefined, validIds: string[]): string | null {
  if (!rawId) return null;
  if (validIds.includes(rawId)) return rawId;
  // c8_task_flow -> c08_task_flow のようなLLMのゼロ埋め落ちタイポを吸収
  const padded = rawId.replace(/^c(\d)_/, 'c0$1_');
  if (validIds.includes(padded)) return padded;
  return rawId;
}

async function auditCase(
  scenario: CaseScenario,
  model: string,
  persona: EvalPersona
): Promise<TargetAudit[]> {
  const cards = buildCaseCards(scenario);
  const cardById = new Map(cards.map((c) => [c.id, c]));
  const allCardIds = cards.map((c) => c.id);
  const charById = new Map(scenario.characters.map((c) => [c.id, c]));
  const prompt = buildBlindPrompt(scenario, cards, persona);
  const raw = await runClaudePrompt(prompt, model);
  const preds = extractJsonArray(raw);
  const predById = new Map(preds.map((p) => [p.targetId, p]));

  const results: TargetAudit[] = [];
  for (const stmt of scenario.statements) {
    const sp = charById.get(stmt.speakerId);
    const speaker = sp ? `${sp.name}（${sp.title}）` : stmt.speakerId;
    for (const tgt of stmt.targets) {
      const { handPhase, availableCardIds } = resolveAvailableCardsForTarget(
        scenario,
        cards,
        cardById,
        stmt.initiallyVisible,
        tgt.panelId,
        tgt.effectiveCardIds
      );
      const p = predById.get(tgt.id);
      const top1 = normalizeCardId(p?.top1, allCardIds) ?? '(none)';
      const top2 = normalizeCardId(p?.top2, allCardIds);
      const partial = tgt.partialCardIds ?? [];
      const bad = tgt.badCardIds ?? [];

      let verdict: CurriculumVerdict = 'FALSE_ATTRACTION';
      if (tgt.effectiveCardIds.includes(top1)) verdict = 'HIT_1';
      else if (bad.includes(top1)) verdict = 'TRAP_HIT';
      else if (top2 && tgt.effectiveCardIds.includes(top2)) verdict = 'HIT_2';
      else if (partial.includes(top1)) verdict = 'PARTIAL_ONLY';

      results.push({
        caseId: scenario.id,
        caseCode: scenario.brief.caseCode,
        statementId: stmt.id,
        targetId: tgt.id,
        persona,
        handPhase,
        availableCardCount: availableCardIds.length,
        speaker,
        phrase: tgt.phrase,
        statementText: stmt.text,
        effectiveCardIds: tgt.effectiveCardIds,
        partialCardIds: partial,
        badCardIds: bad,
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
  let persona: EvalPersona = 'fde';
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--case' && argv[i + 1]) {
      targetCaseId = argv[i + 1];
      i += 1;
    } else if (argv[i] === '--model' && argv[i + 1]) {
      model = argv[i + 1];
      i += 1;
    } else if (argv[i] === '--persona' && (argv[i + 1] === 'fde' || argv[i + 1] === 'novice')) {
      persona = argv[i + 1] as EvalPersona;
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

  console.log(
    `🔎 ブラインド・カリキュラム診断を開始（対象: ${targetScenarios.length} 案件 / persona=${persona} / model=${model}）...`
  );

  const allResults: TargetAudit[] = [];
  const concurrency = 4;
  for (let i = 0; i < targetScenarios.length; i += concurrency) {
    const batch = targetScenarios.slice(i, i + concurrency);
    const settled = await Promise.all(batch.map((sc) => auditCase(sc, model, persona)));
    for (const rows of settled) allResults.push(...rows);
  }

  const total = allResults.length;
  const hit1 = allResults.filter((r) => r.verdict === 'HIT_1').length;
  const hit2 = allResults.filter((r) => r.verdict === 'HIT_2').length;
  const trapHit = allResults.filter((r) => r.verdict === 'TRAP_HIT').length;
  const partialOnly = allResults.filter((r) => r.verdict === 'PARTIAL_ONLY').length;
  const falseAttr = allResults.filter((r) => r.verdict === 'FALSE_ATTRACTION').length;
  const lowConf = allResults.filter((r) => r.confidence === 'low');

  console.log('\n=== カリキュラム診断サマリ ===');
  console.log(
    `全ターゲット: ${total}件 | ◎本命納得: ${hit1 + hit2} (Top1:${hit1} / Top2:${hit2}) | 💡意図的トラップ: ${trapHit} | △役割かぶり: ${partialOnly} | 🚨無関係カード誤誘発: ${falseAttr} | 迷い(low): ${lowConf.length}`
  );

  const falseList = allResults.filter((r) => r.verdict === 'FALSE_ATTRACTION');
  console.log(`\n=== 🚨 無関係カードへの誤誘発（最優先レビュー: ${falseList.length}件） ===`);
  for (const r of falseList) {
    console.log(`[FALSE_ATTRACTION] ${r.caseCode}(${r.caseId}) ${r.targetId} 「${r.phrase}」`);
    console.log(
      `   選択: top1=${r.predictedTop1}, top2=${r.predictedTop2 ?? '-'} | 正解: [${r.effectiveCardIds.join(', ')}] | partial: [${r.partialCardIds.join(', ')}] | bad: [${r.badCardIds.join(', ')}]`
    );
    if (r.note) console.log(`   所見: ${r.note}`);
  }

  const trapList = allResults.filter((r) => r.verdict === 'TRAP_HIT');
  if (trapList.length > 0) {
    console.log(`\n=== 💡 意図的トラップ命中（${trapList.length}件 / FDE目線なら要確認） ===`);
    for (const r of trapList) {
      console.log(`[TRAP_HIT] ${r.caseCode}(${r.caseId}) ${r.targetId} 「${r.phrase}」`);
      console.log(
        `   選択: top1=${r.predictedTop1}(bad), top2=${r.predictedTop2 ?? '-'} | 正解: [${r.effectiveCardIds.join(', ')}]`
      );
      if (r.note) console.log(`   所見: ${r.note}`);
    }
  }

  const partialList = allResults.filter((r) => r.verdict === 'PARTIAL_ONLY');
  if (partialList.length > 0) {
    console.log(`\n=== △ 役割かぶり・Partial止まり（${partialList.length}件） ===`);
    for (const r of partialList) {
      console.log(`[PARTIAL_ONLY] ${r.caseCode}(${r.caseId}) ${r.targetId} 「${r.phrase}」`);
      console.log(
        `   選択: top1=${r.predictedTop1}(partial), top2=${r.predictedTop2 ?? '-'} | 正解: [${r.effectiveCardIds.join(', ')}]`
      );
      if (r.note) console.log(`   所見: ${r.note}`);
    }
  }

  mkdirSync(join(process.cwd(), '.ai-reports'), { recursive: true });
  const reportPath = join(process.cwd(), `.ai-reports/blind-match-${persona}.json`);
  writeFileSync(
    reportPath,
    JSON.stringify(
      { persona, total, hit1, hit2, trapHit, partialOnly, falseAttr, results: allResults },
      null,
      2
    )
  );
  console.log(`\n📄 詳細レポート保存: ${reportPath}`);
  return 0;
}
