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
  top3?: string | null;
  reasonableCards?: string[];
  highlightSuggestion?: string | null;
  confidence?: 'high' | 'medium' | 'low';
  note?: string;
}

interface UnnaturalMissFinding {
  cardId: string;
  severity: 'high' | 'medium';
  fixType: 'fix_highlight' | 'add_partial' | 'fix_card';
  reason: string;
  suggestion: string;
}

interface NemawashiPairFinding {
  caseCode: string;
  caseId: string;
  scope: string;
  hookId: string;
  cardId: string;
  severity: 'high' | 'medium';
  issueType: 'echo_only' | 'off_topic' | 'unspoken_premise';
  reason: string;
  suggestion: string;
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
  predictedTop3: string | null;
  reasonableCards: string[];
  unnaturalMissCardIds: string[];
  highlightSuggestion: string | null;
  reverseMissFindings?: UnnaturalMissFinding[];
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
          '商談・ヒアリングの現場で、相手の信頼を損ねずに真因と制約を引き出すプロ目線で、各発言の highlightedPhrase（光っている語句）に対して、availableCardIds の中から以下を分類してください。',
          '1. top1: まず切るべき本命カード / top2: 次善のカード / top3: 3番手にあり得るカード（なければnull）',
          '2. reasonableCards: top1〜top3以外も含め、「FDEとしてこの highlightedPhrase に投げたら、本命でなくても会話として自然に受け止められるべき（怒られたり完全ミス扱いされたら不自然な）カードID」をすべて列挙（最大4件）',
          '3. highlightSuggestion: highlightedPhrase が広すぎる・本命の手がかりが発言本文側にあって漏れている・別カードを誤誘発しやすい場合のみ、より適切なハイライト語句の修正案を1行で記載（問題なければ null）',
          '※【ハイリスク・根拠必須】カードは、相手の話をまだ聞いていない initial 発言でいきなり切ると反発を招くため、根拠が揃った場面・後半で切るのがプロの定石です。',
          '※すでに発言内に具体的な数値（件数・時間・割合等）が出ている場合は、同じ数字を重ね聞きせず、中身・目的・手順など欠けている情報を取りにいくのが定石です。',
        ]
      : [
          'あなたは要件定義ゲーム『FDEクエスト』の初見プレイヤーです。',
          '以下の「使える質問カード一覧」だけを見て、各発言の highlightedPhrase（光っている語句）に対して、availableCardIds の中から「自分がぶつけたくなるカード」を1位(top1)・2位(top2)・3位(top3)で選び、さらに「投げても怒られるのはおかしい自然なカード(reasonableCards)」も挙げてください。',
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
    '【出力形式】説明文なしで、以下のJSON配列のみを出力してください（JSON文字列の値の中に二重引用符 " は含めず、引用には必ず「」を使ってください）。',
    '[{"targetId":"...","top1":"card_id","top2":"card_id_or_null","top3":"card_id_or_null","reasonableCards":["card_id"],"highlightSuggestion":"修正案またはnull","confidence":"high|medium|low","note":"選定理由や教材としての所見を1行で"}]',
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

function buildReverseMissAuditPrompt(
  scenario: CaseScenario,
  cards: SkillCard[],
  audits: TargetAudit[]
): string {
  const cardById = new Map(cards.map((c) => [c.id, c]));
  const rows: string[] = [];
  for (const a of audits) {
    const stmt = scenario.statements.find((s) => s.id === a.statementId);
    const tgt = stmt?.targets.find((t) => t.id === a.targetId);
    if (!stmt || !tgt) continue;
    const { availableCardIds } = resolveAvailableCardsForTarget(
      scenario,
      cards,
      cardById,
      stmt.initiallyVisible,
      tgt.panelId,
      tgt.effectiveCardIds
    );
    const covered = new Set<string>([
      ...tgt.effectiveCardIds,
      ...(tgt.partialCardIds ?? []),
      ...(tgt.badCardIds ?? []),
      ...Object.keys(tgt.reactions),
    ]);
    const globalCardIds = new Set((scenario.globalCardActions ?? []).map((a) => a.cardId));
    const missCandidates = availableCardIds
      .filter((cid) => !covered.has(cid) && !globalCardIds.has(cid))
      .map((cid) => cardById.get(cid))
      .filter((c): c is SkillCard => Boolean(c) && c.id !== 'card_summarize')
      .map((c) => ({ id: c.id, name: c.name, preview: c.actionPreview }));
    if (missCandidates.length === 0) continue;
    rows.push(
      JSON.stringify({
        targetId: tgt.id,
        speaker: a.speaker,
        statement: stmt.text,
        highlightedPhrase: tgt.phrase,
        effectiveCardIds: tgt.effectiveCardIds,
        currentlyMissCards: missCandidates,
      })
    );
  }
  if (rows.length === 0) return '';
  return [
    'あなたは要件定義教材『FDEクエスト』の品質監査官です。',
    '以下の各ターゲットについて、currentlyMissCards は現在「ミス扱い（default_miss・信頼減少・進展なし）」になるカード一覧です。',
    '各ターゲットごとに、currentlyMissCards の中に「実際のFDEがこの highlightedPhrase にこのカードを投げたとき、ミス扱い・警戒反応になるのは不自然・理不尽だ」と感じるカードがあるか厳しく審査してください。',
    '※目的は「甘くして怒られをなくす」ことではありません。本当に筋違い・無関係なカード（例：品質の話に予算カード等）はそのままミスで正常なので、findings には絶対に入れないでください。',
    '※「highlightedPhrase の選び方が悪くてこのカードを誤誘発している」場合は fixType を "fix_highlight"、「カード側の役割や表現が紛らわしい」場合は "fix_card"、「FDEの切り口として自然なので partial で受け止めるべき」場合は "add_partial" としてください。',
    '※不自然なミスが1件もないターゲットは findings を空配列 [] にしてください。',
    '',
    `【案件】${scenario.brief.caseCode}: ${scenario.title}`,
    '【監査対象（JSONL）】',
    ...rows,
    '',
    '【出力形式】説明文なしで、以下のJSON配列のみを出力してください。',
    '[{"targetId":"...","findings":[{"cardId":"...","severity":"high|medium","fixType":"fix_highlight|add_partial|fix_card","reason":"なぜ不自然か1行で","suggestion":"ハイライト語句・カード・partialの具体的修正案"}]}]',
  ].join('\n');
}

async function auditCase(
  scenario: CaseScenario,
  model: string,
  persona: EvalPersona,
  auditMiss: boolean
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
      const top3 = normalizeCardId(p?.top3, allCardIds);
      const reasonableCards = (p?.reasonableCards ?? [])
        .map((cid) => normalizeCardId(cid, allCardIds))
        .filter((cid): cid is string => Boolean(cid) && availableCardIds.includes(cid));
      const partial = tgt.partialCardIds ?? [];
      const bad = tgt.badCardIds ?? [];
      const covered = new Set<string>([
        ...tgt.effectiveCardIds,
        ...partial,
        ...bad,
        ...Object.keys(tgt.reactions),
      ]);
      const candidateSet = new Set<string>(
        [top1, top2, top3, ...reasonableCards].filter(
          (cid): cid is string => Boolean(cid) && cid !== '(none)' && availableCardIds.includes(cid)
        )
      );
      const globalCardIds = new Set((scenario.globalCardActions ?? []).map((a) => a.cardId));
      const unnaturalMissCardIds = [...candidateSet].filter((cid) => {
        if (covered.has(cid) || globalCardIds.has(cid)) return false;
        const c = cardById.get(cid);
        return Boolean(c) && cid !== 'card_summarize';
      });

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
        predictedTop3: top3,
        reasonableCards,
        unnaturalMissCardIds,
        highlightSuggestion: p?.highlightSuggestion ?? null,
        confidence: p?.confidence ?? 'unknown',
        note: p?.note ?? '',
        verdict,
      });
    }
  }

  if (auditMiss) {
    const revPrompt = buildReverseMissAuditPrompt(scenario, cards, results);
    if (revPrompt) {
      const revRaw = await runClaudePrompt(revPrompt, model);
      const revParsed = extractJsonArray(revRaw) as unknown as Array<{
        targetId: string;
        findings?: UnnaturalMissFinding[];
      }>;
      const revById = new Map(revParsed.map((x) => [x.targetId, x.findings ?? []]));
      for (const r of results) {
        const list = revById.get(r.targetId);
        if (list && list.length > 0) {
          r.reverseMissFindings = list;
        }
      }
    }
  }

  return results;
}

async function auditNemawashiPairs(
  scenario: CaseScenario,
  model: string
): Promise<NemawashiPairFinding[]> {
  const nm = scenario.nemawashi;
  if (!nm) return [];
  const charById = new Map(scenario.characters.map((c) => [c.id, c]));
  const rows: string[] = [];

  const pushPairs = (
    scope: string,
    speakerId: string,
    statement: string,
    hooks: Array<{ id: string; text: string; fitCardIds: string[] }>,
    hitReaction: string | undefined
  ) => {
    const sp = charById.get(speakerId);
    const speaker = sp ? `${sp.name}（${sp.title}）` : speakerId;
    for (const h of hooks) {
      for (const cardId of h.fitCardIds) {
        const face = nm.cardFaces[cardId];
        if (!face?.pitch) continue;
        rows.push(
          JSON.stringify({
            scope,
            hookId: h.id,
            cardId,
            speaker,
            opponentConcern: statement,
            highlightedConcern: h.text,
            playerCardPitch: face.pitch,
            opponentHitReaction: hitReaction ?? '',
          })
        );
      }
    }
  };

  for (const st of nm.stakeholders) {
    pushPairs(`stakeholder:${st.id}`, st.characterId, st.meeting.statement, st.meeting.hooks, st.meeting.hitReaction);
    if (st.continuity?.nextConcern?.hooks && st.continuity.nextConcern.hooks.length > 0) {
      const nextHooks = st.continuity.nextConcern.hooks
        .map((nh) => {
          const base = st.meeting.hooks.find((h) => h.id === nh.id);
          return base ? { id: base.id, text: nh.text, fitCardIds: base.fitCardIds } : null;
        })
        .filter((h): h is { id: string; text: string; fitCardIds: string[] } => Boolean(h));
      pushPairs(
        `stakeholder:${st.id}:next`,
        st.characterId,
        st.continuity.nextConcern.statement,
        nextHooks,
        st.continuity.nextConcern.hitReaction ?? st.meeting.hitReaction
      );
    }
  }
  for (const eq of nm.executiveQuestions) {
    pushPairs(
      `executive:${eq.id}`,
      nm.executiveCharacterId,
      eq.meeting.statement,
      eq.meeting.hooks,
      eq.meeting.hitReaction
    );
  }
  if (rows.length === 0) return [];

  const prompt = [
    'あなたは要件定義教材『FDEクエスト』の会話自然性監査官です。',
    '以下は仲間集め・決裁バトルにおける「相手の懸念（opponentConcern）→ プレイヤーが正解カードで言うセリフ（playerCardPitch）→ 相手の納得返答（opponentHitReaction）」の1往復ペア一覧です。',
    '人間の目線で声に出して読み、以下の3つのいずれかに該当する「不自然な正解ペア」だけを厳しく指摘してください（問題ないペアは出力しないでください）：',
    '1. echo_only: 相手が懸念していることへの解決・反論ではなく、相手本人が元々知っている現状や数字をそのまま言い返しているだけ。',
    '2. off_topic: highlightedConcern（相手が気にしている論点）と playerCardPitch の内容が噛み合っていない。',
    '3. unspoken_premise: opponentHitReaction が、opponentConcern にも playerCardPitch にも書かれていない具体的な数字・仕組み・条件を勝手に先読みして納得している。',
    '※問題が1件もなければ空配列 [] を返してください。',
    '',
    `【案件】${scenario.brief.caseCode}: ${scenario.title}`,
    '【1往復ペア一覧（JSONL）】',
    ...rows,
    '',
    '【出力形式】説明文なしで、不自然なペアだけのJSON配列を出力してください（値の中に二重引用符 " は含めず「」を使用）。',
    '[{"scope":"...","hookId":"...","cardId":"...","severity":"high|medium","issueType":"echo_only|off_topic|unspoken_premise","reason":"何がどう不自然か1行で","suggestion":"fitCardIdsから外す／hitReactionやpitchを直す等の具体案"}]',
  ].join('\n');

  const raw = await runClaudePrompt(prompt, model);
  const parsed = extractJsonArray(raw) as unknown as Array<Omit<NemawashiPairFinding, 'caseCode' | 'caseId'>>;
  return parsed.map((p) => ({
    caseCode: scenario.brief.caseCode,
    caseId: scenario.id,
    ...p,
  }));
}

export async function main(argv: string[]): Promise<number> {
  let targetCaseId: string | null = null;
  let model = 'haiku';
  let persona: EvalPersona = 'fde';
  let auditMiss = false;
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
    } else if (argv[i] === '--audit-miss') {
      auditMiss = true;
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
    `🔎 ブラインド・カリキュラム診断を開始（対象: ${targetScenarios.length} 案件 / persona=${persona} / model=${model}${auditMiss ? ' / +逆向き不自然ミス監査' : ''}）...`
  );

  const allResults: TargetAudit[] = [];
  const allNemawashiFindings: NemawashiPairFinding[] = [];
  const concurrency = 4;
  for (let i = 0; i < targetScenarios.length; i += concurrency) {
    const batch = targetScenarios.slice(i, i + concurrency);
    const settled = await Promise.all(batch.map((sc) => auditCase(sc, model, persona, auditMiss)));
    for (const rows of settled) allResults.push(...rows);
    if (auditMiss) {
      const nmSettled = await Promise.all(batch.map((sc) => auditNemawashiPairs(sc, model)));
      for (const rows of nmSettled) allNemawashiFindings.push(...rows);
    }
  }

  const total = allResults.length;
  const hit1 = allResults.filter((r) => r.verdict === 'HIT_1').length;
  const hit2 = allResults.filter((r) => r.verdict === 'HIT_2').length;
  const trapHit = allResults.filter((r) => r.verdict === 'TRAP_HIT').length;
  const partialOnly = allResults.filter((r) => r.verdict === 'PARTIAL_ONLY').length;
  const falseAttr = allResults.filter((r) => r.verdict === 'FALSE_ATTRACTION').length;
  const unnaturalMissTargets = allResults.filter((r) => r.unnaturalMissCardIds.length > 0);
  const reverseMissTargets = allResults.filter((r) => (r.reverseMissFindings?.length ?? 0) > 0);
  const lowConf = allResults.filter((r) => r.confidence === 'low');

  console.log('\n=== カリキュラム診断サマリ ===');
  console.log(
    `全ターゲット: ${total}件 | ◎本命納得: ${hit1 + hit2} (Top1:${hit1} / Top2:${hit2}) | 💡意図的トラップ: ${trapHit} | △役割かぶり: ${partialOnly} | 🚨無関係カード誤誘発: ${falseAttr} | ⚠️Top3/自然候補のミス落ち: ${unnaturalMissTargets.length}件 | 迷い(low): ${lowConf.length}`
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

  if (unnaturalMissTargets.length > 0) {
    console.log(`\n=== ⚠️ Top3/自然候補なのに default_miss 落ちするターゲット（${unnaturalMissTargets.length}件） ===`);
    for (const r of unnaturalMissTargets) {
      console.log(`[UNNATURAL_MISS] ${r.caseCode}(${r.caseId}) ${r.targetId} 「${r.phrase}」`);
      console.log(
        `   ミス落ち自然候補: [${r.unnaturalMissCardIds.join(', ')}] | top1=${r.predictedTop1}, top2=${r.predictedTop2 ?? '-'}, top3=${r.predictedTop3 ?? '-'} | 正解: [${r.effectiveCardIds.join(', ')}]`
      );
      if (r.highlightSuggestion) console.log(`   ハイライト改善案: ${r.highlightSuggestion}`);
      if (r.note) console.log(`   所見: ${r.note}`);
    }
  }

  if (reverseMissTargets.length > 0) {
    console.log(`\n=== 🔍 逆向き不自然ミス監査（--audit-miss 検出: ${reverseMissTargets.length}件） ===`);
    for (const r of reverseMissTargets) {
      console.log(`[REVERSE_MISS] ${r.caseCode}(${r.caseId}) ${r.targetId} 「${r.phrase}」`);
      for (const f of r.reverseMissFindings ?? []) {
        console.log(`   - (${f.severity}/${f.fixType}) ${f.cardId}: ${f.reason}`);
        console.log(`     → 修正案: ${f.suggestion}`);
      }
    }
  }

  if (auditMiss) {
    console.log(`\n=== 💬 仲間集め・決裁バトル 1往復会話監査（検出: ${allNemawashiFindings.length}件） ===`);
    for (const f of allNemawashiFindings) {
      console.log(`[NEMAWASHI_FIT] ${f.caseCode}(${f.caseId}) ${f.scope} / ${f.hookId} × ${f.cardId} (${f.severity}/${f.issueType})`);
      console.log(`   理由: ${f.reason}`);
      console.log(`   → 修正案: ${f.suggestion}`);
    }
  }

  mkdirSync(join(process.cwd(), '.ai-reports'), { recursive: true });
  const reportPath = join(process.cwd(), `.ai-reports/blind-match-${persona}.json`);
  writeFileSync(
    reportPath,
    JSON.stringify(
      { persona, total, hit1, hit2, trapHit, partialOnly, falseAttr, results: allResults, nemawashiFindings: allNemawashiFindings },
      null,
      2
    )
  );
  console.log(`\n📄 詳細レポート保存: ${reportPath}`);
  return 0;
}
