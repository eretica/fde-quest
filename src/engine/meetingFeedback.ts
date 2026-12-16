/**
 * 仲間集め・決裁での「相手の返答」を、判定結果・出したカード・当たった論点・残る論点から共通生成する（純粋関数）。
 *
 * - 認めるのは「FDEが出した根拠（カードの中身）」。相手自身の主張・懸念の言葉を「〜の点は分かった」と引用しない
 *   （引用すると相手の主張を認めたように読める）。論点は中立な呼び名（MeetingHook.topic）で言う
 * - カード見出しを「」で読み上げない。中身の言い換え（MeetingCardFace.gist）で受け止める
 * - 否定的な事実（negative: 無い・足りない・危ない）は「それなら判断できる」とは言わず、前提が変わったことを認める
 * - 口調は相手に合わせる（丁寧／ぶっきらぼう／くだけた柔らかい口調）。決裁者とは別の言い回しにする
 * - 2枚目以降は「追加分への反応」「同じ論点の補強」で1枚目と同じ文にしない。外れも2回目以降は言い回しを変える
 * - 外れでは、提示内容と相手が判断したいことのずれだけを示す（正解カード名・未取得の数値・完成した対策は言わない）
 * - 一部の根拠だけで「全部分かっているな」と褒めない
 * 案件側は、意味が伝わりにくい組み合わせだけ MeetingHook.acknowledgementByCardId で認定文を差し替えられる。
 */
import type {
  CaseScenario,
  Expression,
  MeetingFeedbackKind,
  MeetingHook,
  MeetingVoice,
  NemawashiConfig,
} from "@/types";

export type MeetingFeedbackScene = "stakeholder" | "executive";
export type MeetingFeedbackJudgement = "hit" | "partial" | "miss" | "rejected";

export interface MeetingFeedbackInput {
  scene: MeetingFeedbackScene;
  judgement: MeetingFeedbackJudgement;
  cardId: string;
  /** 出したカードの表示名（コーチング用。cardFaces.headline → 取得済みパネルの正式タイトル → お墨付き名） */
  cardLabel: string;
  /** 相手が言い換えるカードの中身（cardFaces.gist。未設定なら見出しを鉤括弧なしで使う） */
  cardGist?: string;
  /** 否定的な事実（無い・足りない・危ない）のカード */
  cardNegative?: boolean;
  /** 相手の発言（口調の判定に使う。closingLine も合わせて見る） */
  statement: string;
  /** 口調の明示指定（StakeholderMeeting.voice）。未指定なら発言から判定 */
  voice?: MeetingVoice;
  /** 当たった論点（hit/partial）、または外したときに相手が判断したかった論点（miss） */
  hook?: MeetingHook;
  /** この1枚より前に答え済みの論点（仲間集め: 今回の切り返しで刺さり済み／決裁: 刺さり済み） */
  answeredHooks: MeetingHook[];
  /** この1枚のあとも答えが出ていない論点 */
  remainingHooks: MeetingHook[];
  /** 決裁: この懸念に、すでに刺さった根拠を出していたか（2枚目以降） */
  hasPriorEvidence?: boolean;
  /** 決裁: 論点はすべて答え済みで、出したカードはどの論点にも刺さらない（外れにせず補足として受け取る） */
  surplus?: boolean;
  /** この相手（懸念）で、この1枚より前に外した回数（2回目以降は言い回しを変える） */
  priorMissCount?: number;
  /** 仲間集めの再挑戦: 前回の到達点（条件付き／保留） */
  revisit?: "conditional" | "hold";
  /** 仲間集めで全論点がそろったときの、案件固有の次の問い（StakeholderMeeting.hitReaction） */
  closingLine?: string;
  /** rejected の理由（操作案内） */
  rejectedReason?: string;
}

export interface MeetingFeedback {
  kind: MeetingFeedbackKind;
  /** 相手の返答（NPC表示・ログの両方にこの文を使う） */
  line: string;
  expression: Expression;
  /** 生成側で用意したコーチング（未設定なら呼び出し側の既存コーチングを使う） */
  coaching?: string;
}

/** 返答に出してはいけない「全部分かっている」型の褒め言葉（テストでも使う） */
export const MEETING_FEEDBACK_FORBIDDEN_PHRASES = [
  "そこまで",
  "全部分かって",
  "すべて分かって",
  "全て分かって",
  "完璧",
] as const;

const CONCERN_MARKERS = ["ただ、", "でも、", "だがな、", "だが、"];

function isPolite(text: string): boolean {
  return /です|ます|ました|ません/.test(text);
}

/** コーチング用の鉤括弧引用。中に「」があれば『』に替える */
function q(text: string): string {
  return `「${text.replace(/「/g, "『").replace(/」/g, "』")}」`;
}

/** followUp（認めた点＋残る懸念）から、残る懸念の部分だけを取り出す。区切りがなければ undefined */
export function extractRemainingConcern(
  followUp: string | undefined,
): string | undefined {
  if (!followUp) return undefined;
  let at = -1;
  for (const m of CONCERN_MARKERS) {
    const i = followUp.indexOf(m);
    if (i > 0 && (at === -1 || i < at)) at = i;
  }
  if (at === -1) return undefined;
  const rest = followUp.slice(at).trim();
  return rest.length > 0 ? rest : undefined;
}

/** 手札カードの表示名。cardFaces → 取得済みパネル → お墨付き の順に引く */
export function meetingCardLabel(
  config: NemawashiConfig,
  scenario: Pick<CaseScenario, "panels">,
  cardId: string,
): string {
  const face = config.cardFaces[cardId]?.headline;
  if (face) return face;
  const panel = scenario.panels.find((p) => p.id === cardId);
  if (panel) return panel.title;
  for (const s of config.stakeholders) {
    for (const a of s.approaches) {
      if (a.endorsement?.id === cardId) return a.endorsement.title;
    }
  }
  return cardId;
}

/** 返答生成に渡すカードの中身（言い換え・否定的事実か） */
export function meetingCardGist(
  config: NemawashiConfig,
  scenario: Pick<CaseScenario, "panels">,
  cardId: string,
): { gist: string; negative: boolean } {
  const face = config.cardFaces[cardId];
  return {
    gist: face?.gist ?? meetingCardLabel(config, scenario, cardId),
    negative: Boolean(face?.negative),
  };
}

function gistOf(input: MeetingFeedbackInput): string {
  return (input.cardGist ?? input.cardLabel).replace(/[「」『』]/g, "");
}

/** 論点の中立な呼び名。topic が無ければ相手の言葉を「」なしで（引用調にしない） */
function topicOf(hook: MeetingHook): string {
  return hook.topic ?? `${hook.text.replace(/[「」『』]/g, "")}という点`;
}

function voiceOf(input: MeetingFeedbackInput): MeetingVoice {
  if (input.scene === "executive") return "plain";
  if (input.voice) return input.voice;
  return isPolite(`${input.statement}${input.closingLine ?? ""}`) ? "polite" : "plain";
}

function joinTopics(hooks: MeetingHook[]): string {
  return hooks.map(topicOf).join("も");
}

/** 仲間集め: 根拠を認める1文（論点は topic で言う。相手の主張は引用しない） */
function stakeholderAck(
  input: MeetingFeedbackInput,
  hook: MeetingHook,
  mode: "first" | "also",
): string {
  const custom = hook.acknowledgementByCardId?.[input.cardId];
  if (custom) return custom;
  const g = gistOf(input);
  const t = topicOf(hook);
  const neg = Boolean(input.cardNegative);
  const voice = voiceOf(input);
  if (voice === "polite") {
    if (mode === "also") {
      return neg
        ? `${g}、ということも承知のうえなら、${t}のほうも話ができます。`
        : `${g}、ということなら、${t}のほうも見えてきました。`;
    }
    return neg
      ? `${g}、という点も押さえたうえでのお話なんですね。${t}については、それなら話ができます。`
      : `${g}、ということですね。${t}については、それで見えてきました。`;
  }
  if (voice === "soft") {
    if (mode === "also") {
      return neg
        ? `${g}、ということも分かったうえでなら、${t}のほうも話ができるわ。`
        : `${g}、ということなら、${t}のほうも分かったわ。`;
    }
    return neg
      ? `${g}、ということも分かっているのね。${t}のことは、それなら話ができるわ。`
      : `${g}、ということね。${t}のことは、それで分かったわ。`;
  }
  if (mode === "also") {
    return neg
      ? `${g}、ってのも承知のうえなら、${t}のほうも聞ける。`
      : `${g}、か。${t}のほうも、それで分かった。`;
  }
  return neg
    ? `${g}、ってのは承知のうえか。${t}のことは、それなら聞ける。`
    : `${g}、ってわけか。${t}のことは、それで分かった。`;
}

/** 再挑戦の前置き（前回の約束・やり取りを踏まえる） */
function revisitPrefix(input: MeetingFeedbackInput): string {
  if (!input.revisit) return "";
  const voice = voiceOf(input);
  if (input.revisit === "conditional") {
    if (voice === "polite") return "前回お約束した分は、そのままで結構です。";
    if (voice === "soft") return "この前約束した分は、そのままでいいわ。";
    return "前に約束した分は、そのままでいい。";
  }
  if (voice === "polite") return "もう一度、伺います。";
  if (voice === "soft") return "もう一度だけ、聞くわね。";
  return "もう一度だけ、聞こう。";
}

/** 仲間集め: 2回目以降の外れの言い回し（相手の言葉で、何を聞きたいのかだけ示す） */
function stakeholderMissAgain(voice: MeetingVoice, topic: string, count: number): string {
  const second = count === 1;
  if (voice === "polite") {
    return second
      ? `うーん、それも少し違うんです。気になっているのは、${topic}のことでして。`
      : `やはり、${topic}への答えにはなっていない気がします。`;
  }
  if (voice === "soft") {
    return second
      ? `それも違うのよ。気になっているのは、${topic}のこと。`
      : `まだ、${topic}の答えにはなっていないわね。`;
  }
  return second
    ? `それも違う。聞いてるのは、${topic}のことだ。`
    : `まだずれてるぞ。${topic}の話をしてくれ。`;
}

function executiveMissAgain(topic: string, count: number): string {
  return count === 1
    ? `……それも違う。聞いているのは${topic}だ。`
    : `まだずれている。${topic}に答えてくれ。`;
}

function missCoaching(input: MeetingFeedbackInput, hook: MeetingHook): string {
  const label = q(input.cardLabel);
  const count = input.priorMissCount ?? 0;
  if (count === 0) return `${label}は、${q(hook.text)}への答えになっていない。${hook.missCoaching}`;
  if (count === 1) return `${label}も、${q(hook.text)}からずれている。${hook.missCoaching}`;
  return `外れが続いている。相手が判断したいのは${topicOf(hook)}。手札の事実がそれに答えるかを、一つずつ確かめよう。`;
}

function stakeholderFeedback(input: MeetingFeedbackInput): MeetingFeedback {
  const voice = voiceOf(input);
  const hook = input.hook;
  if (!hook) throw new Error("仲間集めの返答生成には論点が必要です");
  const g = gistOf(input);

  if (input.judgement === "miss") {
    const count = input.priorMissCount ?? 0;
    const repeated = input.answeredHooks.find((h) =>
      h.fitCardIds.includes(input.cardId),
    );
    if (repeated) {
      const rt = topicOf(repeated);
      const lead =
        voice === "polite"
          ? `その話は、${rt}のところで伺いました。`
          : voice === "soft"
            ? `その話は、${rt}のところで聞いたわ。`
            : `その話は、${rt}のところで聞いた。`;
      return {
        kind: "repeat",
        line: `${lead}${count === 0 ? hook.missReaction : stakeholderMissAgain(voice, topicOf(hook), count)}`,
        expression: "guarded",
        coaching: `${q(input.cardLabel)}は、もう答えた${q(repeated.text)}と同じ論点。残っているのは${q(hook.text)}のほう。${hook.missCoaching}`,
      };
    }
    const lead =
      voice === "polite"
        ? `${g}、というお話ですね。`
        : voice === "soft"
          ? `${g}、という話ね。`
          : `${g}、って話か。`;
    return {
      kind: "mismatch",
      line: count === 0 ? `${lead}${hook.missReaction}` : stakeholderMissAgain(voice, topicOf(hook), count),
      expression: "guarded",
      coaching: missCoaching(input, hook),
    };
  }

  const prefix = revisitPrefix(input);
  if (input.judgement === "partial") {
    const next = input.remainingHooks[0];
    const tail =
      extractRemainingConcern(hook.followUp) ??
      (next
        ? voice === "polite"
          ? `ただ、${topicOf(next)}のほうは、まだ決めきれません。`
          : voice === "soft"
            ? `でも、${topicOf(next)}のほうは、まだ決められないわ。`
            : `だが、${topicOf(next)}のほうは、まだ決めきれない。`
        : "");
    return {
      kind: "acknowledge_with_concern",
      line: `${prefix}${stakeholderAck(input, hook, "first")}${tail}`,
      expression: "neutral",
    };
  }

  // 全論点がそろって軟化（1論点の相手は初回、複数論点の相手は最後の1つ）
  const multi = input.answeredHooks.length > 0;
  return {
    kind: multi ? "all_concerns_answered" : "acknowledge",
    line: `${prefix}${stakeholderAck(input, hook, multi ? "also" : "first")}${input.closingLine ?? ""}`,
    expression: "impressed",
    coaching: "",
  };
}

function executiveFeedback(input: MeetingFeedbackInput): MeetingFeedback {
  const hook = input.hook;
  if (!hook) throw new Error("決裁の返答生成には論点が必要です");
  const g = gistOf(input);
  const t = topicOf(hook);
  const neg = Boolean(input.cardNegative);
  const custom = hook.acknowledgementByCardId?.[input.cardId];
  // この1枚で答えが出た論点（同じカードが刺さる別の論点を含む）を除いた、まだ答えていない論点
  const others = input.remainingHooks.filter(
    (h) => h.id !== hook.id && !h.fitCardIds.includes(input.cardId),
  );

  if (input.surplus) {
    const done = input.answeredHooks.length > 0 ? input.answeredHooks : [hook];
    return {
      kind: "reinforce",
      line: `${g}、という話か。${joinTopics(done)}は、もう聞いている。今の判断の補足として受け取っておく。`,
      expression: "neutral",
      coaching: "論点にはもう答え終えている。このカードは判断の補足にとどまる。",
    };
  }

  if (input.judgement === "miss") {
    const count = input.priorMissCount ?? 0;
    return {
      kind: "mismatch",
      line: count === 0 ? `${g}、という話か。${hook.missReaction}` : executiveMissAgain(t, count),
      expression: "angry",
      coaching: missCoaching(input, hook),
    };
  }

  const alreadyAnswered = input.answeredHooks.some((h) => h.id === hook.id);
  if (input.hasPriorEvidence && alreadyAnswered) {
    const rest = others[0];
    const head =
      custom ??
      (neg
        ? `${g}、ということか。${t}の前提として、覚えておく。`
        : `${g}、ということか。${t}の裏付けにはなる。`);
    return {
      kind: "reinforce",
      line: `${head}${
        rest
          ? `だが、${topicOf(rest)}のほうは、それではまだ答えになっていない。`
          : ""
      }`,
      expression: "guarded",
      coaching: rest
        ? `同じ論点の裏付けを重ねた。${q(rest.text)}まで答えたことにはならない。`
        : "同じ論点の裏付けを重ねた。",
    };
  }

  if (input.hasPriorEvidence) {
    const head =
      custom ??
      (neg
        ? `それに、${g}、ということか。${t}のほうも、その事実を前提に考えるしかないな。`
        : `それに、${g}、ということか。${t}のほうも、それで判断できる。`);
    return {
      kind: "add_point",
      line: `${head}${others[0] ? `残るは${topicOf(others[0])}だな。` : ""}`,
      expression: "neutral",
      coaching: "別の論点にも根拠を示せた。",
    };
  }

  // 同じ1枚がまだ答えていない別の論点にも刺さるなら、その論点もまとめて認める
  const covered = input.remainingHooks.filter(
    (h) => h.id !== hook.id && h.fitCardIds.includes(input.cardId),
  );
  let head: string;
  if (custom) head = custom;
  else if (covered.length > 0) {
    const all = joinTopics([hook, ...covered]);
    head = neg
      ? `${g}、ということか。……楽観はできんな。${all}も、その事実を前提に考えよう。`
      : `${g}、ということか。${all}も、それで見えてきた。`;
  } else {
    head = neg
      ? `${g}、ということか。……楽観はできんな。${t}は、その事実を前提に考えよう。`
      : `${g}、ということか。${t}は、それで見えてきた。`;
  }
  return {
    kind: "acknowledge",
    line: `${head}${others[0] ? `${topicOf(others[0])}のほうは、まだ聞いていないがな。` : ""}`,
    expression: "neutral",
  };
}

/** 判定結果から相手の返答と表情を作る（同じ入力なら必ず同じ出力） */
export function buildMeetingFeedback(
  input: MeetingFeedbackInput,
): MeetingFeedback {
  if (input.judgement === "rejected") {
    return {
      kind: "guidance",
      line: input.rejectedReason ?? "",
      expression: "neutral",
      coaching: input.rejectedReason ?? "",
    };
  }
  return input.scene === "stakeholder"
    ? stakeholderFeedback(input)
    : executiveFeedback(input);
}
