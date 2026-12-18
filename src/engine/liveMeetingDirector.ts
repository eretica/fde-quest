/**
 * 『AIライブ商談ルーム』決定論 Director（3層分離の中核）
 *
 * 同じイベント列（分類結果の列）なら状態・点数は100%一致する。
 * 日時・乱数・LLMには一切依存しない。LLMは「分類」と「演技」だけを担当する。
 */
import type {
  AgreementMemo,
  AllowedFact,
  ClosingTopic,
  CitedMaterialLine,
  LiveMeetingRank,
  LiveMeetingReview,
  LiveMeetingScenario,
  LiveMeetingState,
  LiveMeetingTurnEvent,
  MeetingFact,
  MeetingIntent,
  MeetingSlip,
  OralRecapResult,
  RecapClassification,
  ReviewScene,
  SilenceResult,
  SlipRecord,
  UtteranceClassification,
} from '@/types';
import { normalizeVoiceUtterance } from './aiHearingEngine';
import { getVerifiableFacts, getVerifiedFactIds, summarizeLiveBoard } from './liveMeetingBoard';

// ---------------------------------------------------------------------------
// 定数
// ---------------------------------------------------------------------------

/** 1ターンで開示できる事実の上限（通常開示のみ。伏線回収による開示は別枠） */
const MAX_REVEALS_PER_TURN = 2;
/** 意図ごとの信頼度の基本変動（地雷系は地雷定義側で処理するため0） */
const INTENT_TRUST_DELTA: Record<MeetingIntent, number> = {
  ask_workflow: 3,
  quantify: 4,
  probe_slip: 2,
  check_constraint: 4,
  check_data_permission: 4,
  translate_jargon: 3,
  use_heavy_jargon: 0,
  premature_solution: 0,
  overpromise: 0,
  confirm_understanding: 2,
  ask_stakeholder: 3,
  cite_material: 2,
  vague_open: -3,
};
const MAX_POSITIVE_BASE_DELTA = 8;
const SLIP_RECOVERY_TRUST = 8;
const SLIP_IMMEDIATE_BONUS = 4;
const RECAP_OBJECTION_TRUST = -4;
const RECAP_AGREEMENT_TRUST = 8;
/** 根拠のない論点を述べたリキャップ（相手は「まだ伺っていない」と戸惑う） */
const RECAP_UNGROUNDED_TRUST = -2;
const TOPIC_MIN_KEYWORD_HITS = 2;

const clamp = (n: number, min: number, max: number) =>
  Math.min(max, Math.max(min, n));

const uniq = <T>(xs: readonly T[]): T[] => Array.from(new Set(xs));

/** 照合用の正規化（音声ノイズ除去 + NFKC + 小文字化 + 空白除去） */
function normalizeForMatch(text: string): string {
  return normalizeVoiceUtterance(text)
    .normalize('NFKC')
    .toLowerCase()
    .replace(/\s+/g, '');
}

function includesTerm(haystack: string, term: string): boolean {
  const t = term.normalize('NFKC').toLowerCase().replace(/\s+/g, '');
  if (!t) return false;
  if (/^[a-z0-9]+$/.test(t)) {
    return new RegExp(`(?<![a-z0-9])${t}(?![a-z0-9])`).test(haystack);
  }
  return haystack.includes(t);
}

const hitCount = (haystack: string, terms: readonly string[]) =>
  terms.filter((t) => includesTerm(haystack, t)).length;

// ---------------------------------------------------------------------------
// チュートリアル難易度（優秀・協力的な担当者）
// ---------------------------------------------------------------------------

/** チュートリアル扱いにする案件ID（独立版ライブ商談の入門シナリオを含む） */
const TUTORIAL_SCENARIO_IDS: readonly string[] = ['case00_tutorial', 'meeting00_hr_onboarding'];

/** チュートリアル難易度か（case00_tutorial / 入門シナリオ / difficulty === 1） */
export function isTutorialScenario(scenario: LiveMeetingScenario): boolean {
  const difficulty = (scenario as { difficulty?: number }).difficulty;
  return TUTORIAL_SCENARIO_IDS.includes(scenario.id) || difficulty === 1;
}

/** 丸投げ（「全部教えて」「要件をまとめて」等）への、優しいナビゲート返答 */
export const TUTORIAL_NAVIGATION_REPLY =
  'そうですね、順番に整理していきましょう。まずは問い合わせの中身か、導入時期のどちらから整理しましょうか？';

/** 初心者向けの話題ガイド（左ペイン用） */
export const TUTORIAL_TOPIC_GUIDE =
  '💡 まずはこんな話題から聞いてみるとスムーズです（例：問い合わせの中身／本業への影響／マニュアルの置き場所／予算と期限）';

/** 事実ごとの「次の話題フック」（未開示事実の中身は含めず、話題の入口だけ示す） */
const TUTORIAL_HOOK_BY_FACT: Record<string, string> = {
  'F-01': 'そういえば、毎月どんな問い合わせが来ているのかも、一度見ていただきたいです。',
  'LN-01': 'あと、私自身の働き方の面でも、少し気になっていることがあるんです。',
  'C-01': 'そういえば、マニュアルの共有フォルダの方も一度見ていただきたいんです。',
  'LM-01': 'あと、そのフォルダの中身についても、念のため一緒に確認させてください。',
  'C-02': '導入の進め方については、来週の情シスとの打ち合わせでも相談したいと思っています。',
};

const WHOLESALE_PATTERN =
  /(全部|ぜんぶ|すべて|全て|丸ごと|一通り).{0,8}(教え|話し|聞かせ|出し)|要件.{0,6}(まとめ|整理|出し|教え)|(まとめて|ざっと).{0,6}(教え|ください)/;

/** 大枠・素直な質問を拾う手がかり（intents と、開示対象にしたい事実キーワード） */
const TUTORIAL_BROAD_CUES: Array<{
  cues: string[];
  intents: MeetingIntent[];
  factTerms?: string[];
}> = [
  {
    cues: ['問い合わせ', '質問', '困って', '困りごと', '悩み', '本業', '課題', '影響', '忙し'],
    intents: ['ask_workflow'],
  },
  {
    cues: ['フォルダ', '中身', 'マニュアル', '置き場', '規程', '規定', 'ドキュメント', '資料の場所'],
    intents: ['check_constraint'],
    factTerms: ['フォルダ', '規程', '資料', 'ドキュメント'],
  },
  {
    cues: ['予算', '期限', '納期', '時期', 'スケジュール', 'いつまで', 'いつ頃', 'いつごろ'],
    intents: ['check_constraint', 'ask_stakeholder'],
    factTerms: ['導入', '承認', '情シス', '同席', '審査'],
  },
];

const TUTORIAL_BLOCKING_INTENTS: readonly MeetingIntent[] = [
  'use_heavy_jargon',
  'overpromise',
  'premature_solution',
];

function isFactEligible(
  fact: MeetingFact,
  revealed: ReadonlySet<string>,
  trust: number
): boolean {
  if (revealed.has(fact.id)) return false;
  if ((fact.requiresFactIds ?? []).some((id) => !revealed.has(id))) return false;
  return trust >= (fact.minTrust ?? 0);
}

/**
 * チュートリアル用の判定緩和。素直な大枠の質問でも intents / matchedFactIds を補い、
 * 完全な丸投げだけは vague_open（信頼度ペナルティなし）に寄せる。
 * 専門用語の連発・早計な約束がある発話は緩和しない（地雷の判定を壊さない）。
 */
export function relaxClassificationForTutorial(
  classification: UtteranceClassification,
  state: LiveMeetingState,
  scenario: LiveMeetingScenario
): UtteranceClassification {
  if (!isTutorialScenario(scenario)) return classification;
  if (classification.intents.some((i) => TUTORIAL_BLOCKING_INTENTS.includes(i))) {
    return classification;
  }
  const hay = normalizeForMatch(classification.utterance);

  if (
    WHOLESALE_PATTERN.test(classification.utterance.normalize('NFKC')) &&
    classification.matchedFactIds.length === 0 &&
    !classification.probedSlipId
  ) {
    return { ...classification, intents: ['vague_open'], matchedFactIds: [] };
  }

  const intents = new Set<MeetingIntent>(classification.intents.filter((i) => i !== 'vague_open'));
  const matched = new Set(classification.matchedFactIds);
  const revealed = new Set(state.revealedFactIds);
  let broadHit = false;
  for (const group of TUTORIAL_BROAD_CUES) {
    if (hitCount(hay, group.cues) === 0) continue;
    broadHit = true;
    group.intents.forEach((i) => intents.add(i));
    if (group.factTerms) {
      for (const fact of scenario.facts) {
        if (hitCount(normalizeForMatch((fact.keywords ?? []).join(' ')), group.factTerms) > 0) {
          matched.add(fact.id);
        }
      }
    }
  }
  const hasAnswerable = scenario.facts.some(
    (f) => matched.has(f.id) && isFactEligible(f, revealed, state.trust)
  );
  if (broadHit && !hasAnswerable) {
    // 大枠の質問: 今答えられる事実のうち、意図が合う先頭の1件を拾う
    const target = scenario.facts.find(
      (f) =>
        isFactEligible(f, revealed, state.trust) &&
        f.revealIntents.some((i) => intents.has(i))
    );
    if (target) matched.add(target.id);
  }
  if (!broadHit && intents.size === 0 && classification.intents.includes('vague_open')) {
    return classification;
  }
  return { ...classification, intents: Array.from(intents), matchedFactIds: Array.from(matched) };
}

/** 相手（プレイヤー）が迷い・困り・曖昧さを見せた発話か（チュートリアルで担当者から主導するきっかけ） */
export const TUTORIAL_CONFUSED_PATTERN =
  /(どうしよ|どうすれば|何から|なにから|どこから|分から|わから|わかん|迷|困っ|悩|難し|むずか|自信な|うーん|えっと|えーと|ちょっと.{0,4}(不安|まよ))/;

export function isTutorialConfusedUtterance(utterance: string): boolean {
  return TUTORIAL_CONFUSED_PATTERN.test(utterance.normalize('NFKC'));
}

/** 事実ごとの「担当者から話題を決めて主導する」一言（未開示事実の中身は含めず、入口だけ示す） */
const TUTORIAL_LEAD_BY_FACT: Record<string, string> = {
  'F-01': 'もしよければ、まず毎月どんな問い合わせが来ているか、そこからお話ししますね。',
  'LN-01': '少し本音も混じるのですが、私自身の働き方で気になっていることからお話ししますね。',
  'C-01': 'それなら、回答のもとになるマニュアルや規程の置き場所からお話ししますね。',
  'LM-01': 'そのフォルダの中身について、気をつけたい点を先にお話ししますね。',
  'C-02': '導入の進め方は、来週の情シスとの打ち合わせも絡むので、その手続きの話から整理しませんか？',
};

/** 話題が出尽くしたときの、まとめ・次の一歩への誘い */
export const TUTORIAL_WRAP_UP_LEAD =
  'ここまでで大枠は見えてきた気がします。そろそろ今日のまとめをして、次の一歩を決めませんか？';

/**
 * 相手が迷っているとき、担当者の側から「〇〇からお話しします」「決めませんか」と主導する一言。
 * チュートリアル以外・迷いの兆候なしなら null
 */
export function buildTutorialLead(
  state: LiveMeetingState,
  scenario: LiveMeetingScenario,
  utterance: string
): string | null {
  if (!isTutorialScenario(scenario)) return null;
  if (!isTutorialConfusedUtterance(utterance)) return null;
  const revealed = new Set(state.revealedFactIds);
  // いま話してもらえる（信頼度・前提を満たした）話題だけを予告する。話せない話題は予告しない
  const next = scenario.facts.find((f) => isFactEligible(f, revealed, state.trust));
  if (!next) {
    return scenario.facts.every((f) => revealed.has(f.id)) ? TUTORIAL_WRAP_UP_LEAD : null;
  }
  return TUTORIAL_LEAD_BY_FACT[next.id] ?? `もしよければ、${next.fogHint}のあたりからお話ししますね。`;
}

/** 会話が止まりそうなときに添える「次の話題フック」。添える話題が無ければ null */
export function buildTutorialHook(
  state: LiveMeetingState,
  scenario: LiveMeetingScenario
): string | null {
  if (!isTutorialScenario(scenario)) return null;
  const revealed = new Set(state.revealedFactIds);
  const next = scenario.facts.find(
    (f) =>
      !revealed.has(f.id) &&
      (f.requiresFactIds ?? []).every((id) => revealed.has(id))
  );
  if (!next) return null;
  return TUTORIAL_HOOK_BY_FACT[next.id] ?? `そういえば、${next.fogHint}のお話もしたいと思っていました。`;
}

// ---------------------------------------------------------------------------
// 初期状態
// ---------------------------------------------------------------------------

export function createInitialLiveMeetingState(
  scenario: LiveMeetingScenario
): LiveMeetingState {
  return {
    scenarioId: scenario.id,
    turn: 0,
    trust: clamp(scenario.initialTrust, 0, 100),
    status: 'active',
    revealedFactIds: [],
    citedLineIds: [],
    slips: [],
    landmineHits: [],
    events: [],
    silenceCount: 0,
    recapAttempts: 0,
    hadRecapObjection: false,
    agreement: null,
  };
}

// ---------------------------------------------------------------------------
// オフライン分類器
// ---------------------------------------------------------------------------

const INTENT_CUES: Partial<Record<MeetingIntent, string[]>> = {
  ask_workflow: ['どんな', 'どのよう', '流れ', '手順', '普段', '業務', '対応して', '困って', '大変', 'いちばん', '一番'],
  quantify: ['何件', 'どのくらい', 'どれくらい', '件数', '頻度', '何時間', 'どの程度', '数字', '人数', '割合', '月に'],
  check_constraint: ['制約', 'ルール', '規程', '規定', '決まり', '制限', '最新', '改定', '禁止', 'フォルダ', 'ドキュメント', '置き場'],
  check_data_permission: ['権限', 'アクセス', '機密', '個人情報', '閲覧', 'セキュリティ', '漏洩', 'データの範囲', '分離', '混在', '混ざ', '評価シート', '給与明細'],
  ask_stakeholder: ['情シス', '情報システム', '誰が', 'どなた', '承認', '決裁', '審査', '他部署', '上長', '関係者', '同席'],
  confirm_understanding: ['整理すると', 'ということですね', 'という理解', '合っていますか', '認識で', '間違いない', '確認させてください'],
  cite_material: ['資料に', '共有いただいた', '資料の'],
};

const TRANSLATE_MARKERS = [
  'つまり',
  '要は',
  '簡単に言うと',
  'かみ砕',
  '噛み砕',
  'たとえば',
  '例えば',
  'というのは',
  'のことで',
  'のことです',
  'という仕組み',
  'みたいなもの',
];

const NEGATED_PROMISE = /(約束は?でき(ま)?せん|確約でき|お約束でき|断言でき|保証でき|ではなく|わけではない|ません)/;
const OVERPROMISE_PATTERNS = [
  /(来月|今月|来週|\d+[ヶか]月)までに.{0,20}(全自動|完全自動|導入|稼働|入れ|実現|完成|リリース)/,
  /(全自動|完全自動).{0,14}(入れ|導入|実現|できま)/,
  /(必ず|間違いなく|確実に|絶対).{0,16}(解決|できま|実現|なくな)/,
];
const PREMATURE_SOLUTION_PATTERNS = [
  /(導入しましょう|入れましょう|入れれば|で解決できま|チャットボットを(入れ|導入|作)|aiチャットを(入れ|導入|作)|ツールを入れ)/,
];

function splitSentences(text: string): string[] {
  return text
    .split(/[。！？!?\n]/)
    .map((s) => s.trim())
    .filter(Boolean);
}

/** 否定されていない文で、パターンに一致するものがあるか */
function hasUnnegatedMatch(text: string, patterns: readonly RegExp[]): boolean {
  return splitSentences(text).some(
    (s) =>
      !NEGATED_PROMISE.test(s) && patterns.some((re) => re.test(s))
  );
}

export function classifyUtteranceOffline(
  utterance: string,
  state: LiveMeetingState,
  scenario: LiveMeetingScenario,
  citedMaterialLine?: CitedMaterialLine | null
): UtteranceClassification {
  const normalized = normalizeVoiceUtterance(utterance);
  const hay = normalizeForMatch(utterance);
  const intents = new Set<MeetingIntent>();

  for (const [intent, cues] of Object.entries(INTENT_CUES) as Array<
    [MeetingIntent, string[]]
  >) {
    if (hitCount(hay, cues) > 0) intents.add(intent);
  }
  for (const [intent, cues] of Object.entries(scenario.intentCues ?? {}) as Array<
    [MeetingIntent, string[]]
  >) {
    if (hitCount(hay, cues) > 0) intents.add(intent);
  }

  // 専門用語: 噛み砕いていれば translate_jargon、そうでなければ相手のITリテラシーに応じて heavy 判定
  const jargonTerms = scenario.jargonTerms.filter((t) => includesTerm(hay, t));
  if (jargonTerms.length > 0) {
    const explained = TRANSLATE_MARKERS.some((m) => hay.includes(m));
    if (explained) {
      intents.add('translate_jargon');
    } else {
      const threshold =
        scenario.persona.techLiteracy === 'low'
          ? 2
          : scenario.persona.techLiteracy === 'medium'
            ? 3
            : Number.POSITIVE_INFINITY;
      if (uniq(jargonTerms.map((t) => t.toLowerCase())).length >= threshold) {
        intents.add('use_heavy_jargon');
      }
    }
  }

  const overpromisePatterns = [
    ...OVERPROMISE_PATTERNS,
    ...(scenario.overpromisePatterns ?? []).map((src) => new RegExp(src)),
  ];
  if (hasUnnegatedMatch(normalized.normalize('NFKC').toLowerCase(), overpromisePatterns)) {
    intents.add('overpromise');
    intents.add('premature_solution');
  } else if (
    hasUnnegatedMatch(normalized.normalize('NFKC').toLowerCase(), PREMATURE_SOLUTION_PATTERNS)
  ) {
    intents.add('premature_solution');
  }

  // 伏線の掘り下げ: 発生済み・未回収の伏線のキーワード or 伏線に関する資料引用
  let probedSlipId: string | null = null;
  const openSlips = state.slips.filter((s) => s.status === 'open');
  const citedHay = citedMaterialLine ? normalizeForMatch(citedMaterialLine.text) : '';
  for (const rec of openSlips) {
    const slip = scenario.slips.find((s) => s.id === rec.slipId);
    if (!slip) continue;
    if (hitCount(hay, slip.keywords) > 0 || (citedHay && hitCount(citedHay, slip.keywords) > 0)) {
      probedSlipId = slip.id;
      break;
    }
  }
  if (probedSlipId) intents.add('probe_slip');

  const citedLineId = citedMaterialLine?.lineId ?? null;
  if (citedMaterialLine) intents.add('cite_material');

  // 事実キーワード
  const matchedFactIds = scenario.facts
    .filter((f) => hitCount(hay, f.keywords ?? []) > 0 || (citedHay && hitCount(citedHay, f.keywords ?? []) > 0))
    .map((f) => f.id);

  // 丸投げ判定: 何の手がかりもない短い問いかけ
  if (intents.size === 0 && hay.length < 18) intents.add('vague_open');

  return {
    utterance: normalized,
    intents: Array.from(intents),
    matchedFactIds,
    probedSlipId,
    citedLineId,
    jargonTerms,
  };
}

// ---------------------------------------------------------------------------
// ターン進行
// ---------------------------------------------------------------------------

export interface AdvanceTurnResult {
  state: LiveMeetingState;
  event: LiveMeetingTurnEvent;
  /** 演技LLMへ渡してよい事実（開示済みのみ） */
  allowedFacts: AllowedFact[];
  /** このターンの返答に混ぜるべき伏線（ポロッと一言） */
  firedSlips: MeetingSlip[];
}

export function buildAllowedFacts(
  revealedFactIds: readonly string[],
  scenario: LiveMeetingScenario
): AllowedFact[] {
  const revealed = new Set(revealedFactIds);
  return scenario.facts
    .filter((f) => revealed.has(f.id))
    .map((f) => ({
      id: f.id,
      code: f.code,
      layer: f.layer,
      title: f.title,
      content: f.content,
    }));
}

function isSlipEligible(
  slip: MeetingSlip,
  turn: number,
  revealed: ReadonlySet<string>
): boolean {
  if (slip.trigger.type === 'turn') return turn >= slip.trigger.turn;
  if (slip.trigger.type === 'after_fact') return revealed.has(slip.trigger.factId);
  return false;
}

function canRevealFact(
  fact: MeetingFact,
  classification: UtteranceClassification,
  revealedBefore: ReadonlySet<string>,
  trustBefore: number
): boolean {
  if (revealedBefore.has(fact.id)) return false;
  if ((fact.requiresFactIds ?? []).some((id) => !revealedBefore.has(id))) return false;
  if (trustBefore < (fact.minTrust ?? 0)) return false;
  if (!classification.matchedFactIds.includes(fact.id)) return false;
  return fact.revealIntents.some((i) => classification.intents.includes(i));
}

export function advanceMeetingTurn(
  state: LiveMeetingState,
  rawClassification: UtteranceClassification,
  scenario: LiveMeetingScenario
): AdvanceTurnResult {
  const tutorial = isTutorialScenario(scenario);
  const classification = relaxClassificationForTutorial(rawClassification, state, scenario);
  const turn = state.turn + 1;
  const trustBefore = state.trust;
  const intents = uniq(classification.intents);
  const revealedBefore = new Set(state.revealedFactIds);
  const revealed = new Set(state.revealedFactIds);
  const newlyRevealed: string[] = [];
  const notes: string[] = [];
  let delta = 0;

  const slips: SlipRecord[] = state.slips.map((s) => ({ ...s }));
  const recovered: string[] = [];
  const immediate: string[] = [];
  const missed: string[] = [];

  // 1. 伏線の回収判定（猶予ターン以内の掘り下げ）
  for (const rec of slips) {
    if (rec.status !== 'open') continue;
    const slip = scenario.slips.find((s) => s.id === rec.slipId);
    if (!slip) continue;
    const isProbe = classification.probedSlipId === slip.id;
    if (isProbe && turn - rec.firedAtTurn <= slip.recoveryWindowTurns) {
      rec.status = 'recovered';
      rec.recoveredAtTurn = turn;
      rec.immediate = turn - rec.firedAtTurn === 1;
      recovered.push(slip.id);
      delta += SLIP_RECOVERY_TRUST;
      if (rec.immediate) {
        immediate.push(slip.id);
        delta += SLIP_IMMEDIATE_BONUS;
        notes.push(`即回収！「${slip.text.slice(0, 20)}…」を直後に拾った`);
      } else {
        notes.push(`伏線を回収（${turn - rec.firedAtTurn}ターン後）`);
      }
      if (!revealed.has(slip.linksFactId)) {
        revealed.add(slip.linksFactId);
        newlyRevealed.push(slip.linksFactId);
      }
    }
  }

  // 2. 期限切れの伏線を missed に
  for (const rec of slips) {
    if (rec.status !== 'open') continue;
    const slip = scenario.slips.find((s) => s.id === rec.slipId);
    if (slip && turn - rec.firedAtTurn >= slip.recoveryWindowTurns) {
      rec.status = 'missed';
      rec.missedAtTurn = turn;
      missed.push(slip.id);
      notes.push(`伏線を逃した: ${slip.id}`);
    }
  }

  // 3. 地雷判定（unlessFactIds が全て開示済みなら発火しない）
  const landmineHits = [...state.landmineHits];
  const firedLandmineIds: string[] = [];
  for (const lm of scenario.landmines) {
    if (!lm.triggerIntents.some((i) => intents.includes(i))) continue;
    const covered =
      (lm.unlessFactIds?.length ?? 0) > 0 &&
      (lm.unlessFactIds ?? []).every((id) => revealedBefore.has(id));
    if (covered) continue;
    firedLandmineIds.push(lm.id);
    delta += lm.trustDelta;
    landmineHits.push({ landmineId: lm.id, turn, trustDelta: lm.trustDelta });
    notes.push(`地雷: ${lm.title}`);
  }

  // 4. 通常の事実開示（地雷で相手が戸惑った/警戒したターンは開示しない）
  if (firedLandmineIds.length === 0) {
    let count = 0;
    for (const fact of scenario.facts) {
      if (count >= MAX_REVEALS_PER_TURN) break;
      if (revealed.has(fact.id)) continue;
      if (canRevealFact(fact, classification, revealedBefore, trustBefore)) {
        revealed.add(fact.id);
        newlyRevealed.push(fact.id);
        count += 1;
      }
    }
  }

  // 4b. 資料の引用を記録し、裏取りの進捗を判定（記録の事実が開示済み or 裏付けの資料行を引用済み）
  const citedLineIds =
    classification.citedLineId && !classification.citedLineId.startsWith('slip:')
      ? uniq([...(state.citedLineIds ?? []), classification.citedLineId])
      : [...(state.citedLineIds ?? [])];
  const verifiedBefore = new Set(getVerifiedFactIds(state, scenario));
  const newlyVerified = getVerifiedFactIds(
    { revealedFactIds: Array.from(revealed), citedLineIds },
    scenario
  ).filter((id) => !verifiedBefore.has(id));
  if (newlyVerified.length > 0) notes.push(`裏取り: ${newlyVerified.join(',')}`);

  // 5. 信頼度。意図による加点は「前進したターン」（新しい開示・伏線回収・裏取り）だけ（ADR-0020）。
  //    新しい情報の出ない質問を重ねても信頼は上がらない。減点（丸投げ等）は前進に関係なく効く
  const progressed = newlyRevealed.length > 0 || recovered.length > 0 || newlyVerified.length > 0;
  let base = 0;
  for (const i of intents) {
    // チュートリアルでは丸投げでも相手は怒らない（ペナルティなしで案内する）
    const d = tutorial && i === 'vague_open' ? 0 : INTENT_TRUST_DELTA[i];
    // チュートリアル（ステージ1）は従来どおり、丁寧な質問そのものでも信頼が上がる（寄り添う手触りを優先）
    base += !tutorial && d > 0 && !progressed ? 0 : d;
  }
  delta += Math.min(base, MAX_POSITIVE_BASE_DELTA);
  const trustAfter = clamp(trustBefore + delta, 0, 100);

  // 6. 新たな伏線の発生（1ターン1件。リンク先が開示済みなら出さない）
  const firedSlips: MeetingSlip[] = [];
  const alreadyFired = new Set(slips.map((s) => s.slipId));
  for (const slip of scenario.slips) {
    if (firedSlips.length > 0) break;
    if (alreadyFired.has(slip.id) || revealed.has(slip.linksFactId)) continue;
    if (isSlipEligible(slip, turn, revealed)) {
      firedSlips.push(slip);
      slips.push({ slipId: slip.id, firedAtTurn: turn, status: 'open' });
    }
  }

  const revealedFactIds = scenario.facts
    .filter((f) => revealed.has(f.id))
    .map((f) => f.id);

  const event: LiveMeetingTurnEvent = {
    id: `ev-${turn}-turn`,
    kind: 'turn',
    turn,
    utterance: classification.utterance,
    intents,
    trustBefore,
    trustAfter,
    trustDelta: trustAfter - trustBefore,
    revealedFactIds: newlyRevealed,
    verifiedFactIds: newlyVerified,
    firedSlipIds: firedSlips.map((s) => s.id),
    recoveredSlipIds: recovered,
    immediateSlipIds: immediate,
    missedSlipIds: missed,
    landmineIds: firedLandmineIds,
    allowedFactIds: revealedFactIds,
    notes,
  };

  const next: LiveMeetingState = {
    ...state,
    turn,
    trust: trustAfter,
    status:
      state.status === 'active' && turn >= scenario.maxTurns ? 'ended' : state.status,
    revealedFactIds,
    citedLineIds,
    slips,
    landmineHits,
    events: [...state.events, event],
  };

  return {
    state: next,
    event,
    allowedFacts: buildAllowedFacts(revealedFactIds, scenario),
    firedSlips,
  };
}

// ---------------------------------------------------------------------------
// 沈黙トリガー
// ---------------------------------------------------------------------------

export function handleSilenceTrigger(
  state: LiveMeetingState,
  scenario: LiveMeetingScenario
): SilenceResult & { state: LiveMeetingState } {
  const revealed = new Set(state.revealedFactIds);
  const fired = new Set(state.slips.map((s) => s.slipId));
  const speakerId = scenario.persona.id;

  const candidates = scenario.slips.filter(
    (s) => !fired.has(s.id) && !revealed.has(s.linksFactId)
  );
  const silenceSlip = candidates.find((s) => s.trigger.type === 'silence');
  const turnSlip = candidates
    .filter((s) => s.trigger.type === 'turn')
    .sort(
      (a, b) =>
        (a.trigger.type === 'turn' ? a.trigger.turn : 0) -
        (b.trigger.type === 'turn' ? b.trigger.turn : 0)
    )[0];
  const afterFactSlip = candidates.find(
    (s) => s.trigger.type === 'after_fact' && revealed.has(s.trigger.factId)
  );
  const slip = silenceSlip ?? afterFactSlip ?? turnSlip;

  let result: SilenceResult;
  const nudgeTime =
    state.revealedFactIds.length >= scenario.facts.length - 1 ||
    state.turn >= scenario.maxTurns - 2;
  const n = state.silenceCount;
  if (slip) {
    result = { kind: 'slip', speakerId: slip.speakerId, text: slip.text, slipId: slip.id };
  } else if (nudgeTime && scenario.silence.closingNudges.length > 0) {
    const arr = scenario.silence.closingNudges;
    result = { kind: 'closing_nudge', speakerId, text: arr[n % arr.length] ?? '' };
  } else {
    const arr = scenario.silence.counterQuestions;
    result = {
      kind: 'counter_question',
      speakerId,
      text: arr[n % Math.max(arr.length, 1)] ?? 'どう進めましょうか？',
    };
  }

  const slips: SlipRecord[] = slip
    ? [...state.slips, { slipId: slip.id, firedAtTurn: state.turn, status: 'open' }]
    : state.slips;

  const event: LiveMeetingTurnEvent = {
    id: `ev-${state.turn}-silence-${n + 1}`,
    kind: 'silence',
    turn: state.turn,
    utterance: '',
    intents: [],
    trustBefore: state.trust,
    trustAfter: state.trust,
    trustDelta: 0,
    revealedFactIds: [],
    verifiedFactIds: [],
    firedSlipIds: slip ? [slip.id] : [],
    recoveredSlipIds: [],
    immediateSlipIds: [],
    missedSlipIds: [],
    landmineIds: [],
    allowedFactIds: state.revealedFactIds,
    notes: [`沈黙: ${result.kind}`],
  };

  return {
    ...result,
    state: {
      ...state,
      slips,
      silenceCount: n + 1,
      events: [...state.events, event],
    },
  };
}

// ---------------------------------------------------------------------------
// 口頭リキャップ
// ---------------------------------------------------------------------------

/** オフライン用: キーワード／NGパターンからリキャップを分類 */
export function classifyRecapOffline(
  utterance: string,
  scenario: LiveMeetingScenario
): RecapClassification {
  const normalized = normalizeVoiceUtterance(utterance);
  const hay = normalizeForMatch(utterance);
  const coveredTopicIds = scenario.closing.requiredTopics
    .filter((t) => hitCount(hay, t.keywords) >= Math.min(TOPIC_MIN_KEYWORD_HITS, t.keywords.length))
    .map((t) => t.id);

  const patterns = scenario.closing.forbiddenPromisePatterns ?? [];
  const lowered = normalized.normalize('NFKC').toLowerCase();
  const violatedPromises = scenario.closing.forbiddenPromises.filter((_, idx) => {
    const src = patterns[idx];
    return src ? hasUnnegatedMatch(lowered, [new RegExp(src)]) : false;
  });
  return { utterance: normalized, coveredTopicIds, violatedPromises };
}

function bestSentenceFor(utterance: string, keywords: readonly string[]): string {
  const sentences = splitSentences(utterance);
  let best = '';
  let bestHits = 0;
  for (const s of sentences) {
    const h = hitCount(normalizeForMatch(s), keywords);
    if (h > bestHits) {
      best = s;
      bestHits = h;
    }
  }
  return best;
}

/** 論点の根拠（相手から聞いた事実 or 事前資料）が揃っているか。指定なしなら照合しない */
export function isTopicGrounded(
  topic: ClosingTopic,
  state: Pick<LiveMeetingState, 'revealedFactIds'>
): boolean {
  const facts = topic.requiresFactIds ?? [];
  const lines = topic.groundingLineIds ?? [];
  if (facts.length === 0 && lines.length === 0) return true;
  if (lines.length > 0) return true; // 事前資料は最初から共有済み
  return facts.some((id) => state.revealedFactIds.includes(id));
}

export function evaluateOralRecap(
  state: LiveMeetingState,
  recap: RecapClassification,
  scenario: LiveMeetingScenario
): OralRecapResult & { state: LiveMeetingState; event: LiveMeetingTurnEvent } {
  const spec = scenario.closing;
  const topicById = new Map(spec.requiredTopics.map((t) => [t.id, t] as const));
  const claimed = uniq(recap.coveredTopicIds.filter((id) => topicById.has(id)));
  // 開示済みの事実と照合: 相手から聞いていない論点は「まとめた」ことにならない（ADR-0020）
  const ungrounded = claimed.filter((id) => !isTopicGrounded(topicById.get(id)!, state));
  const covered = claimed.filter((id) => !ungrounded.includes(id));
  const violated = uniq(
    recap.violatedPromises.filter((p) => spec.forbiddenPromises.includes(p))
  );
  const missing = spec.requiredTopics.map((t) => t.id).filter((id) => !covered.includes(id));
  const missingMandatory = spec.requiredTopics
    .filter((t) => t.mandatory && !covered.includes(t.id))
    .map((t) => t.id);
  const agreed =
    violated.length === 0 &&
    ungrounded.length === 0 &&
    missingMandatory.length === 0 &&
    covered.length >= spec.passTopicCount;
  const turn = state.turn + 1;
  const labelOf = (id: string) => topicById.get(id)?.label ?? id;

  // 不足論点は必須を先に挙げる
  const missingOrdered = [
    ...missingMandatory,
    ...missing.filter((id) => !missingMandatory.includes(id)),
  ];
  const objectionPoints = [
    ...violated.map((p) => `「${p}」はまだ確認が取れていないので、そのままは約束できません`),
    ...(violated.length === 0
      ? ungrounded.map((id) => `「${labelOf(id)}」は、まだ今日のお話には出ていなかったと思います`)
      : []),
    ...(violated.length === 0 && ungrounded.length === 0 && !agreed
      ? missingOrdered.map((id) =>
          missingMandatory.includes(id)
            ? `「${labelOf(id)}」がまとめに入っていません。ここは外せない点です`
            : `「${labelOf(id)}」の整理がまだ足りません`
        )
      : []),
  ];

  let clientReply: string;
  if (agreed) {
    clientReply = 'はい、その整理でお願いします。私の理解とも合っています。';
  } else if (violated.length > 0) {
    clientReply = `ちょっと待ってください、それは私の一存では決められません。${objectionPoints[0] ?? ''}。その点を直した形でもう一度まとめていただけますか？`;
  } else if (ungrounded.length > 0) {
    clientReply = `えっと……${objectionPoints[0] ?? ''}。今日伺った範囲で、もう一度まとめていただけますか？`;
  } else {
    clientReply = `もう少しだけ整理させてください。${objectionPoints[0] ?? ''}。`;
  }

  const trustDelta = agreed
    ? RECAP_AGREEMENT_TRUST
    : violated.length > 0
      ? RECAP_OBJECTION_TRUST
      : ungrounded.length > 0
        ? RECAP_UNGROUNDED_TRUST
        : 0;
  const trustAfter = clamp(state.trust + trustDelta, 0, 100);
  const correctedAfterObjection = agreed && state.hadRecapObjection;

  const agreement: AgreementMemo | null = agreed
    ? {
        agreedAtTurn: turn,
        coveredTopicIds: covered,
        summaryLines: covered.map((id) => {
          const t = topicById.get(id);
          const sentence = bestSentenceFor(recap.utterance, t?.keywords ?? []);
          return `${t?.label ?? id}: ${sentence}`;
        }),
        openItems: missing.map(labelOf),
        correctedAfterObjection,
      }
    : null;

  const event: LiveMeetingTurnEvent = {
    id: `ev-${turn}-recap`,
    kind: 'recap',
    turn,
    utterance: recap.utterance,
    intents: ['confirm_understanding'],
    trustBefore: state.trust,
    trustAfter,
    trustDelta: trustAfter - state.trust,
    revealedFactIds: [],
    verifiedFactIds: [],
    firedSlipIds: [],
    recoveredSlipIds: [],
    immediateSlipIds: [],
    missedSlipIds: [],
    landmineIds: [],
    allowedFactIds: state.revealedFactIds,
    notes: agreed
      ? [correctedAfterObjection ? '修正リキャップで合意成立' : '合意成立']
      : violated.length > 0
        ? violated.map((p) => `異議: ${p}`)
        : ungrounded.length > 0
          ? [`根拠なし: ${ungrounded.join(',')}`]
          : [`論点不足: ${missingOrdered.join(',')}`],
  };

  // 根拠のない論点を述べた・NG約束をした場合は「異議あり」として記録（S判定に影響）
  const objected = violated.length > 0 || ungrounded.length > 0;
  return {
    agreed,
    coveredTopicIds: covered,
    missingTopicIds: missing,
    ungroundedTopicIds: ungrounded,
    violatedPromises: violated,
    objectionPoints,
    clientReply,
    agreement,
    event,
    state: {
      ...state,
      turn,
      trust: trustAfter,
      status: agreed ? 'agreed' : state.status,
      recapAttempts: state.recapAttempts + 1,
      hadRecapObjection: state.hadRecapObjection || objected,
      agreement: agreed ? agreement : state.agreement,
      events: [...state.events, event],
    },
  };
}

/** 合意せずに商談を終える（詰み防止。レビューは F になる） */
export function endMeetingWithoutAgreement(state: LiveMeetingState): LiveMeetingState {
  if (state.status === 'agreed') return state;
  return { ...state, status: 'ended' };
}

// ---------------------------------------------------------------------------
// レビュー
// ---------------------------------------------------------------------------

const clip = (s: string, n = 60) => (s.length > n ? `${s.slice(0, n)}…` : s);

/** 配点（合計100。地雷は別に −6/回・上限 −24） */
export const LIVE_MEETING_SCORE_WEIGHT = {
  trust: 15,
  facts: 25,
  slips: 15,
  verification: 10,
  agreement: 35,
} as const;
const WEIGHT = LIVE_MEETING_SCORE_WEIGHT;
/** ランクの下限点（合意が前提。B 以上でクリア） */
export const LIVE_MEETING_RANK_LINE = { S: 92, A: 78, B: 60 } as const;
const RANK_LINE = LIVE_MEETING_RANK_LINE;

export function buildLiveMeetingReview(
  state: LiveMeetingState,
  scenario: LiveMeetingScenario
): LiveMeetingReview {
  const turnEvents = state.events.filter((e) => e.kind !== 'silence');

  // --- 点数（確定イベントログ由来の状態のみから算出。配点は ADR-0020） ---
  const revealedSet = new Set(state.revealedFactIds);
  const trust = Math.round((state.trust / 100) * WEIGHT.trust);
  const facts = Math.round(
    (state.revealedFactIds.length / Math.max(scenario.facts.length, 1)) * WEIGHT.facts
  );
  const recoveredRecs = state.slips.filter((s) => s.status === 'recovered');
  const immediateCount = recoveredRecs.filter((s) => s.immediate).length;
  // 先回り: 伏線が出る前にリンク先の事実を聞けた（伏線が発生しなかった）なら回収と同じに数える
  const firedSlipIds = new Set(state.slips.map((s) => s.slipId));
  const preemptedSlipIds = scenario.slips
    .filter((sl) => !firedSlipIds.has(sl.id) && revealedSet.has(sl.linksFactId))
    .map((sl) => sl.id);
  const slipTotal = Math.max(scenario.slips.length, 1);
  const slips = Math.min(
    WEIGHT.slips,
    Math.round(
      ((recoveredRecs.length + preemptedSlipIds.length) / slipTotal) * (WEIGHT.slips - 2) +
        (immediateCount / slipTotal) * 2
    )
  );
  const verifiable = getVerifiableFacts(scenario);
  const verifiedSet = new Set(getVerifiedFactIds(state, scenario));
  const verification =
    verifiable.length === 0
      ? 0
      : Math.round(
          (verifiable.filter((f) => verifiedSet.has(f.id)).length / verifiable.length) *
            WEIGHT.verification
        );
  const agreement = state.agreement
    ? WEIGHT.agreement - (state.agreement.correctedAfterObjection ? 5 : 0)
    : 0;
  const landminePenalty = Math.min(24, state.landmineHits.length * 6);
  const score = clamp(
    trust + facts + slips + verification + agreement - landminePenalty,
    0,
    100
  );
  const board = summarizeLiveBoard(state, scenario);
  const goalsCovered = board.filter((b) => b.goal).every((b) => b.status !== 'unconfirmed');
  // 合意なしは F。合意しても薄ければ C（未クリア）。クリアは B 以上（カード側の修了と揃える）
  const rank: LiveMeetingRank = !state.agreement
    ? 'F'
    : score >= RANK_LINE.S &&
        state.landmineHits.length === 0 &&
        !state.agreement.correctedAfterObjection &&
        goalsCovered
      ? 'S'
      : score >= RANK_LINE.A
        ? 'A'
        : score >= RANK_LINE.B
          ? 'B'
          : 'C';
  const cleared = rank === 'S' || rank === 'A' || rank === 'B';

  // --- 決定的な3場面 ---
  const findUtterance = (turn: number, kind?: string) =>
    turnEvents.find((e) => e.turn === turn && (!kind || e.kind === kind))?.utterance ?? '';

  // 場面1: 拾えた伏線（最も早く回収した1件。即回収を優先）
  const caughtRec =
    recoveredRecs.find((s) => s.immediate) ?? recoveredRecs[0] ?? null;
  const caughtSlip = caughtRec
    ? scenario.slips.find((s) => s.id === caughtRec.slipId)
    : undefined;
  const preemptedSlip = scenario.slips.find((sl) => sl.id === preemptedSlipIds[0]);
  const preemptedTurn = preemptedSlip
    ? (state.events.find((e) => e.revealedFactIds.includes(preemptedSlip.linksFactId))?.turn ?? 0)
    : 0;
  const scene1: ReviewScene =
    caughtRec && caughtSlip
      ? {
          kind: 'caught_slip',
          turn: caughtRec.recoveredAtTurn ?? caughtRec.firedAtTurn,
          title: caughtRec.immediate ? '即回収！ポロッと一言を逃さなかった' : 'ポロッと一言を拾えた',
          quote: clip(findUtterance(caughtRec.recoveredAtTurn ?? 0)),
          commentary: `相手の「${clip(caughtSlip.text, 40)}」を拾ったことで、「${
            scenario.facts.find((f) => f.id === caughtSlip.linksFactId)?.title ?? caughtSlip.linksFactId
          }」に踏み込めました。`,
        }
      : preemptedSlip
        ? {
            kind: 'caught_slip',
            turn: preemptedTurn,
            title: '相手が漏らす前に、先回りして聞けた',
            quote: clip(findUtterance(preemptedTurn)),
            commentary: `「${
              scenario.facts.find((f) => f.id === preemptedSlip.linksFactId)?.title ??
              preemptedSlip.linksFactId
            }」を、相手がポロッと漏らす前に自分から確かめられました。伏線を拾うのと同じだけ価値があります。`,
          }
        : {
          kind: 'caught_slip',
          turn: 0,
          title: '拾えた伏線はまだありません',
          quote: '',
          commentary:
            '相手がポロッと漏らす一言には、本音や制約の入口が隠れています。次は発言の直後に「今のところ、もう少し教えてください」と掘り下げてみましょう。',
        };

  // 場面2: 逃した一言や躓き（missed伏線 → 地雷 → 最大の信頼低下 の優先順）
  const missedRec = state.slips.find((s) => s.status === 'missed');
  const missedSlip = missedRec
    ? scenario.slips.find((s) => s.id === missedRec.slipId)
    : undefined;
  const worstLandmine = [...state.landmineHits].sort(
    (a, b) => a.trustDelta - b.trustDelta || a.turn - b.turn
  )[0];
  const worstEvent = turnEvents
    .filter((e) => e.kind === 'turn' && e.trustDelta < 0)
    .sort((a, b) => a.trustDelta - b.trustDelta || a.turn - b.turn)[0];
  let scene2: ReviewScene;
  if (missedRec && missedSlip && (!worstLandmine || worstLandmine.trustDelta > -10)) {
    scene2 = {
      kind: 'missed_moment',
      turn: missedRec.missedAtTurn ?? missedRec.firedAtTurn,
      title: 'ポロッと一言を逃した',
      quote: clip(missedSlip.text, 70),
      commentary: `「${
        scenario.facts.find((f) => f.id === missedSlip.linksFactId)?.title ?? missedSlip.linksFactId
      }」への入口でしたが、${missedSlip.recoveryWindowTurns}ターン以内に掘り下げられませんでした。`,
    };
  } else if (worstLandmine) {
    const lm = scenario.landmines.find((l) => l.id === worstLandmine.landmineId);
    scene2 = {
      kind: 'missed_moment',
      turn: worstLandmine.turn,
      title: lm?.title ?? '地雷を踏んだ',
      quote: clip(findUtterance(worstLandmine.turn)),
      commentary: lm?.explanation ?? '相手の信頼を大きく損ねました。',
    };
  } else if (worstEvent) {
    scene2 = {
      kind: 'missed_moment',
      turn: worstEvent.turn,
      title: '相手の反応が曇った一言',
      quote: clip(worstEvent.utterance),
      commentary: '質問の対象や狙いが伝わらず、相手が答えづらそうでした。何について聞きたいかを一言添えると伝わります。',
    };
  } else if (state.revealedFactIds.length * 2 < scenario.facts.length) {
    scene2 = {
      kind: 'missed_moment',
      turn: 0,
      title: 'まだ聞けていないことが多い',
      quote: '',
      commentary:
        'ホワイトボードに「未確認」の枠が残っています。枠の「確認の観点」を手がかりに、相手の業務の言葉で一つずつ聞いてみましょう。',
    };
  } else {
    scene2 = {
      kind: 'missed_moment',
      turn: 0,
      title: '大きな躓きはありませんでした',
      quote: '',
      commentary: '地雷も伏線の取りこぼしもなく進行できました。',
    };
  }

  // 場面3: 合意を動かした発言（合意成立のリキャップ → 最大の信頼上昇ターン）
  const agreeEvent = state.events.find(
    (e) => e.kind === 'recap' && state.agreement && e.turn === state.agreement.agreedAtTurn
  );
  const bestEvent = turnEvents
    .filter((e) => e.kind === 'turn' && e.trustDelta > 0)
    .sort((a, b) => b.trustDelta - a.trustDelta || a.turn - b.turn)[0];
  let scene3: ReviewScene;
  if (agreeEvent && state.agreement) {
    scene3 = {
      kind: 'agreement_driver',
      turn: agreeEvent.turn,
      title: state.agreement.correctedAfterObjection
        ? '異議を受けて修正し、合意に至った'
        : '口頭リキャップで合意が成立した',
      quote: clip(agreeEvent.utterance, 80),
      commentary: state.agreement.correctedAfterObjection
        ? '未確認の約束を取り下げ、確認事項として切り分け直したことで、相手が安心して合意できました。'
        : '論点を漏れなく整理し、未確認事項を明示したことで合意に至りました。',
    };
  } else if (bestEvent) {
    scene3 = {
      kind: 'agreement_driver',
      turn: bestEvent.turn,
      title: '信頼を最も押し上げた一言',
      quote: clip(bestEvent.utterance),
      commentary: '相手の言葉に寄り添った具体的な質問で、信頼が大きく上がりました。',
    };
  } else {
    scene3 = {
      kind: 'agreement_driver',
      turn: 0,
      title: '合意を動かした発言はまだありません',
      quote: '',
      commentary: `最後に「${scenario.closing.requiredTopics
        .map((t) => t.label)
        .join('・')}」を、今日聞いた事実に沿って口頭で整理すると合意に近づきます。`,
    };
  }

  return {
    score,
    rank,
    cleared,
    breakdown: { trust, facts, slips, verification, agreement, landminePenalty },
    board,
    preemptedSlipIds,
    scenes: [scene1, scene2, scene3],
    agreement: state.agreement,
  };
}
