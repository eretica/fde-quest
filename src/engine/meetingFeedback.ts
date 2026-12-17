/**
 * 仲間集め・決裁での「相手の返答」を、判定結果・出したカード・当たった論点・残る論点から共通生成する（純粋関数）。
 *
 * - 認めるのは「FDEが出した根拠（カードの中身）」。相手自身の主張・懸念の言葉を「〜の点は分かった」と引用しない
 *   （引用すると相手の主張を認めたように読める）。論点は中立な呼び名（MeetingHook.topic）で言う
 * - カード見出しを「」で読み上げない。FDEの発言（pitch）をそのまま繰り返さない（「〜ということか」型の復唱をしない）。
 *   直前の発言への短い反応＋論点（topic）で受け止める。中身を言い換えたい組み合わせだけ案件側で acknowledgementByCardId を書く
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
  /**
   * 「話し合いの余裕」の段階（ADR-0019。外しで余裕を使ったときだけ）。
   * first=ズレだけ示し核心の解説は後回し / warn=次で打ち切りと明示 / closed=打ち切りの返答。
   * 未設定（打ち切り対象外の案件・答えようがない外し）は従来どおり最初から具体的に説明する
   */
  tensionStage?: TensionStage;
}

export type TensionStage = "first" | "warn" | "closed";

/** 2回目のズレで出す予告（UI・テストで同じ文を使う） */
export const TENSION_WARNING = "次もずれたら、この話し合いは終了する。相手の懸念を読み返そう。";
/** 打ち切り時のコーチング */
export const TENSION_CLOSED_COACHING = "論点のずれが3回続き、この話し合いは打ち切りになった。";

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

/** 論点の中立な呼び名。topic が無ければ相手の言葉を「」なしで（引用調にしない） */
export function topicOf(hook: MeetingHook): string {
  return hook.topic ?? `${hook.text.replace(/[「」『』]/g, "")}という点`;
}

function voiceOf(input: MeetingFeedbackInput): MeetingVoice {
  if (input.scene === "executive") return "plain";
  if (input.voice) return input.voice;
  return isPolite(`${input.statement}${input.closingLine ?? ""}`) ? "polite" : "plain";
}

/** 仲間集めの相手の口調（返答生成と同じ判定。打ち切りの返答など、カードを伴わない台詞に使う） */
export function stakeholderVoiceOf(meeting: {
  voice?: MeetingVoice;
  statement: string;
  hitReaction?: string;
}): MeetingVoice {
  return voiceOf({
    scene: "stakeholder",
    judgement: "miss",
    cardId: "",
    cardLabel: "",
    statement: meeting.statement,
    voice: meeting.voice,
    closingLine: meeting.hitReaction,
    answeredHooks: [],
    remainingHooks: [],
  });
}

function joinTopics(hooks: MeetingHook[]): string {
  return hooks.map(topicOf).join("と");
}

/** 仲間集め: 根拠を認める1文（論点は topic で言う。相手の主張は引用しない） */
function stakeholderAck(
  input: MeetingFeedbackInput,
  hook: MeetingHook,
  mode: "first" | "also",
): string {
  const custom = hook.acknowledgementByCardId?.[input.cardId];
  if (custom) return custom;
  const t = topicOf(hook);
  const neg = Boolean(input.cardNegative);
  const voice = voiceOf(input);
  if (voice === "polite") {
    if (mode === "also") {
      return neg
        ? `その点も承知のうえなら、${t}のほうも話ができます。`
        : `なるほど、それなら${t}のほうも見えてきました。`;
    }
    return neg
      ? `その点も押さえたうえでのお話なんですね。${t}については、それなら話ができます。`
      : `なるほど、そういうことでしたか。${t}については、それで見えてきました。`;
  }
  if (voice === "soft") {
    if (mode === "also") {
      return neg
        ? `それも分かったうえでなら、${t}のほうも話ができるわ。`
        : `それなら、${t}のほうも分かったわ。`;
    }
    return neg
      ? `それも分かっているのね。${t}のことは、それなら話ができるわ。`
      : `そういうことなのね。${t}のことは、それで分かったわ。`;
  }
  if (mode === "also") {
    return neg
      ? `それも承知のうえなら、${t}のほうも聞ける。`
      : `……なるほどな。${t}のほうも、それで分かった。`;
  }
  return neg
    ? `それは承知のうえか。${t}のことは、それなら聞ける。`
    : `……そういうことか。${t}のことは、それで分かった。`;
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

/** 仲間集め: 余裕を使い切ったときの相手の返答（その日の協力は約束しない。既にある約束は維持） */
export function stakeholderClosingLine(voice: MeetingVoice, keepsPromise: boolean): string {
  if (voice === "polite") {
    return keepsPromise
      ? "前回お約束した分は、そのままで結構です。ただ、今日はこれ以上お話を進めるのは難しいです。"
      : "申し訳ありませんが、今日は協力をお約束できません。";
  }
  if (voice === "soft") {
    return keepsPromise
      ? "この前約束した分は、そのままでいいわ。でも、今日はこれ以上は話せないわね。"
      : "ごめんなさい。今日は、協力を約束できないわ。";
  }
  return keepsPromise
    ? "前に約束した分は、そのままでいい。だが、今日はこれ以上話しても進まない。"
    : "悪いが、今日は協力を約束できない。";
}

// ===== 「🫥 根拠はまだない（正直に伝える）」カード（手札トレイの常設カード） =====

/** 手札トレイに常設する「根拠なしで正直に伝える」カードの見出し（UI・テストで同じ文を使う） */
export const NO_EVIDENCE_CARD_TITLE = "根拠はまだない";
export const NO_EVIDENCE_CARD_SUB = "正直に伝える";

/** FDE の発言（仲間集め=確認してから出直す／決裁=未確認を前提に判断を仰ぐ） */
export function noEvidencePlayerLine(scene: MeetingFeedbackScene): string {
  return scene === "stakeholder"
    ? "正直に申し上げます。その点に答えられる根拠は、まだ手元にありません。確かめてから、改めてご相談させてください。"
    : "正直に申し上げます。この点の根拠は、まだ確認できていません。未確認であることを前提に、進め方をご判断いただけますか。";
}

/** 仲間集め: 根拠がないと正直に伝えられたときの相手の返答（今日は保留。既にある約束は維持） */
export function stakeholderNoEvidenceLine(voice: MeetingVoice, keepsPromise: boolean): string {
  if (voice === "polite") {
    return keepsPromise
      ? "正直に言っていただけて助かります。前回お約束した分は、そのままで結構です。この先の話は、根拠がそろってからにしましょう。"
      : "正直に言っていただけて助かります。では、根拠がそろうまで、この件は保留にさせてください。";
  }
  if (voice === "soft") {
    return keepsPromise
      ? "正直に言ってくれてありがとう。この前約束した分は、そのままでいいわ。続きは、根拠がそろってからね。"
      : "正直に言ってくれてありがとう。じゃあ、根拠がそろうまでは保留にしておくわね。";
  }
  return keepsPromise
    ? "……根拠はまだない、か。正直なのはいい。前に約束した分はそのままでいいが、続きは根拠がそろってからだ。"
    : "……根拠はまだない、か。正直なのはいい。だが、それなら今日は保留だ。";
}

/** 決裁: 根拠がないと正直に伝えられたときの決裁者の返答（未確認の前提で決め手を聞く） */
export const EXECUTIVE_NO_EVIDENCE_LINE =
  "……根拠はまだない、か。分かったふりをされるよりはいい。未確認だという前提で、どう進めるのかを聞こう。";

/** 決裁: 余裕を使い切ったときの決裁者の返答（その懸念は解消できていないまま次へ） */
export const EXECUTIVE_CLOSING_LINE =
  "……この件は、これ以上聞いても噛み合わない。解消できていない懸念として、次に進む。";

/** 余裕の段階に合わせて外しのコーチングを絞る（核心の解説は打ち切り・決着後の振り返りで一度だけ出す） */
function stagedMissCoaching(input: MeetingFeedbackInput, hook: MeetingHook, full: string): string {
  const label = q(input.cardLabel);
  switch (input.tensionStage) {
    case "first":
      return `${label}は、${q(hook.text)}への答えになっていない。`;
    case "warn":
      return `${label}も、${q(hook.text)}からずれている。${TENSION_WARNING}`;
    case "closed":
      return TENSION_CLOSED_COACHING;
    default:
      return full;
  }
}

function missCoaching(input: MeetingFeedbackInput, hook: MeetingHook): string {
  return stagedMissCoaching(input, hook, fullMissCoaching(input, hook));
}

function fullMissCoaching(input: MeetingFeedbackInput, hook: MeetingHook): string {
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
      if (input.tensionStage === "closed") {
        return { kind: "mismatch", line: stakeholderClosingLine(voice, false), expression: "angry", coaching: TENSION_CLOSED_COACHING };
      }
      const repeatNote = `${q(input.cardLabel)}は、もう答えた${q(repeated.text)}と同じ論点。残っているのは${q(hook.text)}のほう。`;
      return {
        kind: "repeat",
        line: `${lead}${count === 0 ? hook.missReaction : stakeholderMissAgain(voice, topicOf(hook), count)}`,
        expression: "guarded",
        coaching:
          input.tensionStage === "first"
            ? repeatNote
            : input.tensionStage === "warn"
              ? `${repeatNote}${TENSION_WARNING}`
              : `${repeatNote}${hook.missCoaching}`,
      };
    }
    const lead =
      voice === "polite"
        ? "お話は分かります。"
        : voice === "soft"
          ? "話は分かるわ。"
          : "……ふむ。";
    if (input.tensionStage === "closed") {
      // 打ち切りの返答。既に約束済み（条件付き）なら、その約束は維持すると添える
      return {
        kind: "mismatch",
        line: stakeholderClosingLine(voice, input.revisit === "conditional"),
        expression: "angry",
        coaching: TENSION_CLOSED_COACHING,
      };
    }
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
      line: `その話は、判断の補足として受け取っておく。${joinTopics(done)}は、もう聞いている。`,
      expression: "neutral",
      coaching: "論点にはもう答え終えている。このカードは判断の補足にとどまる。",
    };
  }

  if (input.judgement === "miss") {
    const count = input.priorMissCount ?? 0;
    if (input.tensionStage === "closed") {
      return { kind: "mismatch", line: EXECUTIVE_CLOSING_LINE, expression: "angry", coaching: TENSION_CLOSED_COACHING };
    }
    return {
      kind: "mismatch",
      line: count === 0 ? `……ふむ。${hook.missReaction}` : executiveMissAgain(t, count),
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
        ? `その事実も、${t}の前提として覚えておく。`
        : `その話も、${t}の裏付けにはなる。`);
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
        ? `それに、その事実か。${t}のほうも、それを前提に考えるしかないな。`
        : `それに、その話なら${t}のほうも判断できる。`);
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
      ? `……楽観はできんな。${all}も、その事実を前提に考えよう。`
      : `……なるほどな。${all}も、それで見えてきた。`;
  } else {
    head = neg
      ? `……楽観はできんな。${t}は、その事実を前提に考えよう。`
      : `……なるほどな。${t}は、それで見えてきた。`;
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
