/**
 * 『AIライブ商談ルーム』ペルソナ振る舞い／学習支援ポリシーの解決（ADR-0021）
 *
 * - 人格の振る舞い（behavior: 演技・誘導）と学習支援（learning: 判定の寛容さ・信頼度）は独立。
 * - プリセット表の単一情報源は src/data/liveMeetings/presets.json。
 *   server/aiHearingServer.mjs も同じ JSON を fs で読み、同じ解決順の最小ミラーを持つ。
 * - 解決順: defaults → preset → 案件 overrides。不正値は console.warn して既定（プリセット値）へフォールバック。
 */
import type {
  LearningPolicy,
  LiveMeetingScenario,
  MeetingIntent,
  PersonaBehavior,
  PresetConfig,
} from '@/types';
import PRESETS from '@/data/liveMeetings/presets.json';

type FieldRule = 'boolean' | 'nonnegative_number' | readonly string[];

interface PresetTable<T> {
  defaults: T;
  presets: Record<string, Partial<T>>;
}

const PERSONA_TABLE = PRESETS.persona as unknown as PresetTable<PersonaBehavior>;
const LEARNING_TABLE = PRESETS.learning as unknown as PresetTable<LearningPolicy>;
const RULES = PRESETS.allowed as unknown as {
  persona: Record<keyof PersonaBehavior, FieldRule>;
  learning: Record<keyof LearningPolicy, FieldRule>;
};

/** 案件の guidance に無いときの汎用文（{fogHint} を置換） */
export const POLICY_FALLBACK_TEXT = {
  navigationReply: PRESETS.fallback.navigationReply,
  wrapUpLead: PRESETS.fallback.wrapUpLead,
  hookTemplate: PRESETS.fallback.hookTemplate,
  leadTemplate: PRESETS.fallback.leadTemplate,
} as const;

/** プレイヤーの迷い・困り・曖昧さ（leadsWhenLost の主導のきっかけ） */
export const CONFUSED_UTTERANCE_PATTERN = new RegExp(PRESETS.patterns.confused);
/** 完全な丸投げ（broad 分類で vague_open に寄せる） */
export const WHOLESALE_UTTERANCE_PATTERN = new RegExp(PRESETS.patterns.wholesale);
/** broad 分類でも緩和しない意図（地雷判定を壊さない） */
export const BROAD_BLOCKING_INTENTS = PRESETS.patterns.broadBlockingIntents as readonly MeetingIntent[];

function isValidField(rule: FieldRule | undefined, value: unknown): boolean {
  if (!rule) return false;
  if (rule === 'boolean') return typeof value === 'boolean';
  if (rule === 'nonnegative_number') return typeof value === 'number' && Number.isFinite(value) && value >= 0;
  return typeof value === 'string' && rule.includes(value);
}

function resolvePreset<T extends object>(
  kind: 'persona' | 'learning',
  table: PresetTable<T>,
  rules: Record<string, FieldRule>,
  config: PresetConfig<string, T> | undefined,
  scenarioId: string
): { value: T; problems: string[] } {
  const problems: string[] = [];
  let base: T = { ...table.defaults };
  if (config) {
    const preset = table.presets[config.preset];
    if (!preset) {
      problems.push(`${scenarioId}: 未知の ${kind} プリセット "${String(config.preset)}"（既定を使用）`);
    } else {
      base = { ...base, ...preset };
    }
  }
  const merged = { ...base } as Record<string, unknown>;
  for (const [key, val] of Object.entries(config?.overrides ?? {})) {
    if (!(key in rules)) {
      problems.push(`${scenarioId}: ${kind}.overrides の未知の項目 "${key}"（無視）`);
      continue;
    }
    if (!isValidField(rules[key], val)) {
      problems.push(`${scenarioId}: ${kind}.overrides.${key} の値が不正 ${JSON.stringify(val)}（プリセット値を使用）`);
      continue;
    }
    merged[key] = val;
  }
  // プリセット表そのものの不正値も既定へ戻す
  for (const [key, rule] of Object.entries(rules)) {
    if (!isValidField(rule, merged[key])) {
      problems.push(`${scenarioId}: ${kind}.${key} の値が不正 ${JSON.stringify(merged[key])}（既定を使用）`);
      merged[key] = (table.defaults as Record<string, unknown>)[key];
    }
  }
  return { value: merged as T, problems };
}

const warned = new Set<string>();
function warnOnce(problems: readonly string[]) {
  for (const p of problems) {
    if (warned.has(p)) continue;
    warned.add(p);
    console.warn(`[liveMeetingPolicy] ${p}`);
  }
}

/** 相手の人格の振る舞い（未指定は標準） */
export function resolvePersonaBehavior(scenario: LiveMeetingScenario): PersonaBehavior {
  const r = resolvePreset('persona', PERSONA_TABLE, RULES.persona, scenario.persona.behavior, scenario.id);
  warnOnce(r.problems);
  return r.value;
}

/** 学習支援ポリシー（未指定は標準） */
export function resolveLearningPolicy(scenario: LiveMeetingScenario): LearningPolicy {
  const r = resolvePreset('learning', LEARNING_TABLE, RULES.learning, scenario.learning, scenario.id);
  warnOnce(r.problems);
  return r.value;
}

/** データ検証用: 不正なプリセット指定・上書きを列挙する（空配列なら正常） */
export function listPolicyProblems(scenario: LiveMeetingScenario): string[] {
  return [
    ...resolvePreset('persona', PERSONA_TABLE, RULES.persona, scenario.persona.behavior, scenario.id).problems,
    ...resolvePreset('learning', LEARNING_TABLE, RULES.learning, scenario.learning, scenario.id).problems,
  ];
}

/** 定義済みのプリセットID（表示・検証用） */
export const PERSONA_PRESET_IDS = Object.keys(PERSONA_TABLE.presets);
export const LEARNING_PRESET_IDS = Object.keys(LEARNING_TABLE.presets);

const PROMPT = PRESETS.prompt as unknown as {
  header: string;
  leadsWhenLost: Record<'true' | 'false', string>;
  hookStyle: Record<PersonaBehavior['hookStyle'], string>;
  jargonAffinity: Record<PersonaBehavior['jargonAffinity'], string>;
  answerStyle: Record<PersonaBehavior['answerStyle'], string>;
  classifyBroad: string;
};

/**
 * 振る舞いから演技プロンプトの指示行を作る（指示が無ければ空配列）。
 * server/aiHearingServer.mjs も presets.json の同じ文面から同じ行を組み立てる。
 */
export function buildBehaviorPromptLines(
  behavior: PersonaBehavior,
  navigationReply: string
): string[] {
  return [
    PROMPT.answerStyle[behavior.answerStyle],
    PROMPT.jargonAffinity[behavior.jargonAffinity],
    PROMPT.leadsWhenLost[behavior.leadsWhenLost ? 'true' : 'false'].split('{navigationReply}').join(navigationReply),
    PROMPT.hookStyle[behavior.hookStyle],
  ].filter((l): l is string => Boolean(l));
}

export const BEHAVIOR_PROMPT_HEADER = PROMPT.header;
export const CLASSIFY_BROAD_PROMPT = PROMPT.classifyBroad;

export function fillFogHint(template: string, fogHint: string): string {
  return template.split('{fogHint}').join(fogHint);
}
