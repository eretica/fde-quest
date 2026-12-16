/**
 * 仲間集め・決裁での「相手の返答」を、判定結果・出したカード・当たった論点・残る論点から共通生成する（純粋関数）。
 *
 * - 何を認めたか（出した根拠の見出し × 当たった論点）と、何がまだ決まらないか（残る論点）を毎回言葉にする
 * - 2枚目以降は「追加分への反応」「同じ論点の補強」で1枚目と同じ文にしない
 * - 外れでは、提示内容と相手が判断したいことのずれだけを示す（正解カード名・未取得の数値・完成した対策は言わない）
 * - 一部の根拠だけで「全部分かっているな」と褒めない
 * 案件側は、意味が伝わりにくい組み合わせだけ MeetingHook.acknowledgementByCardId で認定文を差し替えられる。
 */
import type {
  CaseScenario,
  Expression,
  MeetingFeedbackKind,
  MeetingHook,
  NemawashiConfig,
} from "@/types";

export type MeetingFeedbackScene = "stakeholder" | "executive";
export type MeetingFeedbackJudgement = "hit" | "partial" | "miss" | "rejected";

export interface MeetingFeedbackInput {
  scene: MeetingFeedbackScene;
  judgement: MeetingFeedbackJudgement;
  cardId: string;
  /** 出したカードの表示名（cardFaces.headline → 取得済みパネルの正式タイトル → お墨付き名） */
  cardLabel: string;
  /** 相手の発言（口調の判定に使う。closingLine も合わせて見る） */
  statement: string;
  /** 当たった論点（hit/partial）、または外したときに相手が判断したかった論点（miss） */
  hook?: MeetingHook;
  /** この1枚より前に答え済みの論点（仲間集め: 今回の切り返しで刺さり済み／決裁: 刺さり済み） */
  answeredHooks: MeetingHook[];
  /** この1枚のあとも答えが出ていない論点 */
  remainingHooks: MeetingHook[];
  /** 決裁: この懸念に、すでに刺さった根拠を出していたか（2枚目以降） */
  hasPriorEvidence?: boolean;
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

/** 鉤括弧で引用する。中に「」があれば『』に替えて二重鉤括弧の入れ子にする */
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

function ackSentence(
  input: MeetingFeedbackInput,
  hook: MeetingHook,
  mode: "first" | "also",
): string {
  const custom = hook.acknowledgementByCardId?.[input.cardId];
  if (custom) return custom;
  const polite = input.scene === "stakeholder" && politeOf(input);
  const label = q(input.cardLabel);
  const point = q(hook.text);
  // 同じ1枚がまだ答えていない別の論点にも刺さるなら、その論点もまとめて認める（決裁）
  const covered = input.remainingHooks.filter(
    (h) => h.id !== hook.id && h.fitCardIds.includes(input.cardId),
  );
  if (input.scene === "executive" && covered.length > 0 && mode === "first") {
    return `${label}か。${point}も${covered.map((h) => q(h.text)).join("も")}も、それで分かった。`;
  }
  if (mode === "also") {
    return polite
      ? `${label}で、${point}の点も見えてきました。`
      : `${label}か。${point}の点も分かった。`;
  }
  return polite
    ? `${label}ということですね。${point}の点は分かりました。`
    : `${label}か。${point}の点は分かった。`;
}

function politeOf(input: MeetingFeedbackInput): boolean {
  return isPolite(`${input.statement}${input.closingLine ?? ""}`);
}

function stakeholderFeedback(input: MeetingFeedbackInput): MeetingFeedback {
  const polite = politeOf(input);
  const hook = input.hook;
  if (!hook) throw new Error("仲間集めの返答生成には論点が必要です");

  if (input.judgement === "miss") {
    const label = q(input.cardLabel);
    const repeated = input.answeredHooks.find((h) =>
      h.fitCardIds.includes(input.cardId),
    );
    if (repeated) {
      return {
        kind: "repeat",
        line: polite
          ? `${label}は、さっき伺った${q(repeated.text)}の話ですね。${hook.missReaction}`
          : `${label}は、さっき聞いた${q(repeated.text)}の話だろう。${hook.missReaction}`,
        expression: "guarded",
        coaching: `${label}は、もう答えた${q(repeated.text)}と同じ論点。残っているのは${q(hook.text)}のほう。${hook.missCoaching}`,
      };
    }
    return {
      kind: "mismatch",
      line: `${polite ? `${label}のお話ですね。` : `${label}の話か。`}${hook.missReaction}`,
      expression: "guarded",
      coaching: `${label}は、${q(hook.text)}への答えになっていない。${hook.missCoaching}`,
    };
  }

  if (input.judgement === "partial") {
    const next = input.remainingHooks[0];
    const tail =
      extractRemainingConcern(hook.followUp) ??
      (next
        ? polite
          ? `ただ、${q(next.text)}の点は、まだ決めきれません。`
          : `だが、${q(next.text)}の点は、まだ決めきれない。`
        : "");
    return {
      kind: "acknowledge_with_concern",
      line: `${ackSentence(input, hook, "first")}${tail}`,
      expression: "neutral",
    };
  }

  // 全論点がそろって軟化（1論点の相手は初回、複数論点の相手は最後の1つ）
  const multi = input.answeredHooks.length > 0;
  return {
    kind: multi ? "all_concerns_answered" : "acknowledge",
    line: `${ackSentence(input, hook, multi ? "also" : "first")}${input.closingLine ?? ""}`,
    expression: "impressed",
    coaching: "",
  };
}

function executiveFeedback(input: MeetingFeedbackInput): MeetingFeedback {
  const hook = input.hook;
  if (!hook) throw new Error("決裁の返答生成には論点が必要です");
  const label = q(input.cardLabel);
  // この1枚で答えが出た論点（同じカードが刺さる別の論点を含む）を除いた、まだ答えていない論点
  const others = input.remainingHooks.filter(
    (h) => h.id !== hook.id && !h.fitCardIds.includes(input.cardId),
  );

  if (input.judgement === "miss") {
    return {
      kind: "mismatch",
      line: `${label}の話か。${hook.missReaction}`,
      expression: "angry",
      coaching: `${label}は、${q(hook.text)}への答えになっていない。${hook.missCoaching}`,
    };
  }

  const alreadyAnswered = input.answeredHooks.some((h) => h.id === hook.id);
  if (input.hasPriorEvidence && alreadyAnswered) {
    const rest = others[0];
    const custom = hook.acknowledgementByCardId?.[input.cardId];
    return {
      kind: "reinforce",
      line: `${custom ?? `${label}か。${q(hook.text)}の裏付けが一つ増えたな。`}${
        rest
          ? `だが、${q(rest.text)}のほうは、それではまだ答えになっていない。`
          : "裏付けとしては受け取っておく。"
      }`,
      expression: "guarded",
      coaching: rest
        ? `同じ論点の裏付けを重ねた。${q(rest.text)}まで答えたことにはならない。`
        : "同じ論点の裏付けを重ねた。",
    };
  }

  if (input.hasPriorEvidence) {
    const custom = hook.acknowledgementByCardId?.[input.cardId];
    return {
      kind: "add_point",
      line: `${custom ?? `${label}もあるのか。それなら${q(hook.text)}のほうも判断できる。`}${
        others[0] ? `残るは${q(others[0].text)}だな。` : ""
      }`,
      expression: "neutral",
      coaching: "別の論点にも根拠を示せた。",
    };
  }

  return {
    kind: "acknowledge",
    line: `${ackSentence(input, hook, "first")}${
      others[0] ? `${q(others[0].text)}のほうは、まだ聞いていないがな。` : ""
    }`,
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
