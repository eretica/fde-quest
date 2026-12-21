import type { Expression, PanelRevealState } from './scenario';
import type { NemawashiWorkloadEffects } from './workload';

/** 根回し相手の状態 */
export type StakeholderStatus = 'unvisited' | 'allied' | 'conditional' | 'hold';

/** 根回しで得られる「お墨付き」（社長ボス戦で根拠として添える） */
export interface EndorsementCard {
  id: string;
  stakeholderId: string;
  title: string;
  /** 協力の範囲 */
  scope: string;
  /** 条件付きの場合の前提 */
  condition?: string;
}

export interface StakeholderApproach {
  id: string;
  label: string;
  /** 解放済みでなければならないパネルID（selectedPanelIds に含めて提示する） */
  requiredPanelIds: string[];
  /** 先に allied にしておくべき根回し相手ID（未達なら conditional） */
  preferredPriorAllyIds?: string[];
  alliedDialogue: string;
  conditionalDialogue: string;
  holdDialogue: string;
  endorsement?: EndorsementCard;
  coachingOnAllied: string;
  coachingOnConditional: string;
  coachingOnHold: string;
}

/** 予備1手で取りこぼしパネルを1枚だけ追加確認する */
export interface StakeholderRecovery {
  panelId: string;
  promptLabel: string;
  recoveryDialogue: string;
  coaching: string;
}

/** 手札カード（事実パネル／お墨付き）の表向きの顔。内部コードは出さず、短い見出しと切り返し台詞だけを持つ */
export interface MeetingCardFace {
  /** パッと見で意味が分かる短い見出し */
  headline: string;
  /**
   * 表示専用の要点: このカードで「何を伝えるか」を1行で（目安20〜26字・上限40字・句点なし）。
   * カード面は見出し＋要点だけにし、要約と台詞の全文は手札トレイの詳細帯で読ませる。判定・手札には使わない。
   * 刺さる語句や解消する懸念は書かない（禁止語と検査は src/data/cardFacePurpose.ts）。未設定なら見出し＋短縮要約で表示する
   */
  purpose?: string;
  /** 「このカードで切り返す」ときの自分の発言（鉤括弧・二重カギなしの平文） */
  pitch: string;
  /**
   * 相手が返答でこのカードの中身を言い換えるときの要約（鉤括弧なし・普通体で終わる節。句点なし）。
   * 例: 見積の時間を食っているのは、過去案件と原価表の探し物だ。見出しをそのまま読み上げない（meetingFeedback）
   */
  gist?: string;
  /** 否定的な事実（無い・足りない・危ない）。返答で「それなら判断できる」とは言わず、前提が変わったことを認める */
  negative?: boolean;
}

/** 仲間集めの相手の口調（返答生成）。polite=丁寧語 / plain=ぶっきらぼう / soft=くだけた柔らかい口調 */
export type MeetingVoice = 'polite' | 'plain' | 'soft';

/** 相手の発言中にハイライトされる「引っかかり語句」 */
export interface MeetingHook {
  id: string;
  /** statement にそのまま含まれる部分文字列 */
  text: string;
  /**
   * 論点の中立な呼び名（名詞句。例: 入力の手間 / 投資の理由）。返答で「〇〇は、それで分かった」「聞いているのは〇〇だ」と
   * 言うときに使い、相手自身の主張（text）を引用して認めたように読めるのを防ぐ
   */
  topic?: string;
  /** この語句に刺さるカードID（パネルIDまたはお墨付きID） */
  fitCardIds: string[];
  /** ズレたカードをぶつけられたときの相手の返し */
  missReaction: string;
  /** なぜズレたかの短いコーチング */
  missCoaching: string;
  /**
   * 仲間集めで語句が2つ以上ある相手のみ: この語句に先に刺さったあと、相手がまだ残っている懸念を自分から切り出す台詞。
   * 語句が2つ以上の相手は、全語句に刺さってはじめて軟化する（順番は自由）。未設定なら hitReaction で代用する。
   */
  followUp?: string;
  /** followUp を出したときのコーチング（どのカードが刺さるかは書かない） */
  followUpCoaching?: string;
  /**
   * 任意: このカード（fitCardIds のいずれか）で刺さったときの短い認定文。共通生成（meetingFeedback）の
   * 「〇〇ということですね。△△の点は分かりました。」では意味が伝わりにくい組み合わせだけに書く。
   */
  acknowledgementByCardId?: Record<string, string>;
}

export type MeetingChoiceQuality = 'best' | 'ok' | 'bad';

/** 部長が軟化したあとの勝負どころ3択 */
export interface MeetingChoice {
  id: string;
  label: string;
  quality: MeetingChoiceQuality;
  reply: string;
  coaching: string;
  /** 合意書に載せる短い条項文（未指定なら label）。選んだ決め手そのものが「仕事へ持ち帰れる合意内容」になる */
  agreementClause?: string;
  /** 合意書の条項見出し（例: 目的・測定と初回範囲） */
  articleTitle?: string;
}

export interface StakeholderMeeting {
  /** 反論セリフ（hooks[].text を含む） */
  statement: string;
  hooks: MeetingHook[];
  /** 的確なカードをぶつけられたときの軟化リアクション */
  hitReaction: string;
  /** 候補カードを手動指定する場合のID（パネルID／お墨付きID）。未指定なら刺さるカード＋ダミーから自動で3〜4枚に絞る */
  candidateCardIds?: string[];
  /** 味方にするとどうなるか（バッジ表示用の短文） */
  allyBenefit: string;
  choices: MeetingChoice[];
  /** 返答の口調（未指定なら発言の語尾から丁寧／ぶっきらぼうを判定） */
  voice?: MeetingVoice;
}

/** 社長の1懸念の会議用スクリプト（方針3択は ExecutiveQuestion.policies を使う） */
export interface ExecutiveMeeting {
  statement: string;
  hooks: MeetingHook[];
  hitReaction: string;
  /** 候補カードを手動指定する場合のID。未指定なら自動で3〜4枚に絞る */
  candidateCardIds?: string[];
  /** 反対のままだと横槍を入れ、味方なら助け舟アシストを出す部長ID */
  blockerStakeholderId: string;
  interjection: string;
  interjectionCoaching: string;
  /** 事実カードが刺さった直後に決裁者が返す追及（厳しいツッコミ）と、味方の助け舟 */
  secondStrike: ExecutiveSecondStrike;
}

export interface ExecutiveSecondStrike {
  /** 決裁者の追及（例: 現場は本当に回るのか？責任は誰が取る？）。鉤括弧つきの話者入り台詞でも平文でもよい */
  challenge: string;
  /** blockerStakeholderId の部長が味方（allied）のときに横から入る助け舟の台詞 */
  assistLine: string;
  /**
   * 任意: blockerStakeholderId が味方でない（ただし反対でもない）とき、代わりに助け舟を出せる相手（横槍・反対の判定には使わない）。
   * 横槍役を持たない相手（新メンバー等）にも、味方にした見返りの助け舟を持たせる。先頭から順に、味方になっている最初の1人。
   */
  backupAssists?: Array<{ stakeholderId: string; line: string }>;
  /** 助け舟がない（味方でない）ときに出すコーチング */
  noAssistCoaching: string;
}

export interface NemawashiStakeholder {
  id: string;
  characterId: string;
  departmentLabel: string;
  responsibility: string;
  openingConcern: string;
  approaches: StakeholderApproach[];
  recovery: StakeholderRecovery;
  meeting: StakeholderMeeting;
  /**
   * 聞き込み結果の引き継ぎ（ADR-0018。任意）。未設定の相手は、聞き込みで納得していても「条件付き賛成」からは始めず、
   * 元の懸念（meeting）のまま。
   */
  continuity?: StakeholderContinuity;
}

/** 仲間集めの冒頭の態度（表示・懸念の差し替え用。正式な協力 stakeholderStates とは別。ADR-0018） */
export type InitialMeetingAttitude = 'oppose' | 'undecided' | 'conditional';

/** 引き継ぎ後の懸念の語句。元の語句IDなら text 以外（fitCardIds・missReaction 等）を元の語句から引き継ぐ */
export type ContinuityHook = Partial<MeetingHook> & { id: string; text: string };

/** 聞き込みで納得済みの相手が、解決済みの懸念を手放したあとに出す懸念（担当・範囲・責任を詰める） */
export interface StakeholderNextConcern {
  /** 前の事実を覚えている台詞（hooks[].text を含む） */
  statement: string;
  /** 残る語句。未設定・空なら協力条件の3択から始める（新しい懸念を無理に足さない） */
  hooks?: ContinuityHook[];
  /** 未設定なら meeting.hitReaction */
  hitReaction?: string;
}

/** 案件側の引き継ぎ設定（ADR-0018） */
export interface StakeholderContinuity {
  /** 聞き込みで本人と確かめ合えていれば解決済みとして手放す語句ID（meeting.hooks のID） */
  settledHookIds: string[];
  /** 本人との認識合わせとみなす聞き込みターゲットID。未設定なら「本人の発言のターゲットを1つ以上攻略」 */
  acknowledgedTargetIds?: string[];
  nextConcern?: StakeholderNextConcern;
  /** 仲間集めで初めて会う相手（聞き込みに登場しない）。冒頭は未判断が基本 */
  newMember?: boolean;
}

/** 聞き込み終了時の状態のうち、仲間集めへ引き継ぐもの（ADR-0018） */
export interface HearingCarryover {
  trust: number;
  maxTrust: number;
  /** 攻略（✅）できた聞き込みターゲットID */
  resolvedTargetIds: string[];
  /** 聞き込みで信頼を落としたまま回復していない人物ID（別人への好手や全体信頼の上昇では消えない） */
  strainedCharacterIds: string[];
  /** 任意: 関係悪化の手がかり（人物ID→信頼を落としたやり取りの語句）。反対で始まる理由の1行に使う */
  strainPhrases?: Record<string, string>;
  /**
   * 任意: 聞き込みで、その人物の返答で手がかり・事実が出たパネル（人物ID→パネルID）。
   * 本人の論点を別人の補足発言側で確定させた場合の認識合わせと、「本人が実際に話した事実」だけを覚えている表示に使う
   */
  revealedPanelIdsBySpeaker?: Record<string, string[]>;
}

/** 相手ごとの冒頭の状態（会議開始時に確定。ADR-0018） */
export interface StakeholderEntryState {
  initialAttitude: InitialMeetingAttitude;
  /** 引き継いだ解決済みの語句ID（再挑戦でも消えない専用領域） */
  settledHookIds: string[];
  /** original=元の懸念 / next=引き継ぎ後の懸念 */
  concernVariant: 'original' | 'next';
  /** 全懸念が解決済みで、協力条件の3択から始める */
  directToChoice?: boolean;
  /**
   * 「聞き込みの話を覚えています」に出す事実（パネルID）。手放した懸念に答える事実のうち、本人の発言で確定したものだけ。
   * 空・未設定なら覚えている表示は出さない（本人が話していない論点や語句の断片を出さない）
   */
  recalledPanelIds?: string[];
  /** 反対で始まる理由（表示用の1行）。initialAttitude=oppose のときだけ */
  opposeReason?: string;
}

export type ExecutiveScopeKind = 'full_launch' | 'limited_pilot' | 'investigation';
export type ExecutiveTheme = 'investment' | 'execution' | 'governance';

export interface ExecutivePolicyOption {
  id: string;
  label: string;
  summary: string;
  scopeKind: ExecutiveScopeKind;
  requiredPanelIds: string[];
  /** 会議で刺さったカードのうち、いずれか1枚あればよい根拠（光るワードごとに刺さるカードが違う懸念向け） */
  requiredAnyPanelIds?: string[];
  /** 添えると合体演出が発動するお墨付きID（すべて allied で獲得し、根拠として提示する） */
  synergyEndorsementIds?: string[];
  isDangerous?: boolean;
  /** 根拠がそろっていても、この方針の評価が超えない上限（実務上1点抜けのある△案など） */
  maxGrade?: ExecutiveGrade;
  /** これらのパネルが未解放なら、根拠が他にそろっていても conditional_pass 止まり（重大地雷の未確認での全面承認を防ぐ） */
  capIfMissingPanelIds?: string[];
  /** 合意書に載せる短い条項文（未指定なら label） */
  agreementClause?: string;
  /** 合意書の条項見出し */
  articleTitle?: string;
  comboDialogue?: string;
  comboAllyCharacterId?: string;
  /**
   * 危険な方針（isDangerous）の再確認（ADR-0009 追補）。選んだ直後に「本当に大丈夫か？」の3択を出し、
   * 根拠パネルを聞き込みで取得済みなら回避・軽減できる。未設定でも汎用の推定・汎用文で動く。
   */
  riskCheck?: PolicyRiskCheck;
  passDialogue: string;
  partialDialogue: string;
  failDialogue: string;
  coaching: string;
}

/** 危険な方針を押し通した場合の「数ヶ月後」の帰結（scenario.burnoutIfs から引けないときだけ案件側に直接書く） */
export interface RiskAftermathStory {
  monthsLater: number;
  title: string;
  story: string;
  lesson: string;
}

/** 危険な方針の再確認に使う案件データ（すべて任意） */
export interface PolicyRiskCheck {
  /** 押し通したときの帰結として引く scenario.burnoutIfs の ID */
  burnoutIfId?: string;
  /** burnoutIfs に合うものがない場合の帰結文（burnoutIfId より優先） */
  aftermath?: RiskAftermathStory;
  /**
   * 再確認で「この方針は危うい」と気づくための根拠パネル（いずれか1枚を取得済みなら回避・軽減できる）。
   * 未設定なら炎上IFの triggerMissingPanelIds（それもなければ懸念の語句に刺さるパネル）を使う。
   */
  safeguardPanelIds?: string[];
}

/** 危険な方針を選んだ直後の再確認3択 */
export type RiskRecheckChoiceId = 'proceed' | 'pause' | 'conditions' | 'defer' | 'force';
// defer / force は「立ち止まって照合したが、必要な証言を聞き込みで確認できていなかった」ときだけ出る2択。
// defer: 延期・追加確認を申し出る（炎上回避・追加調査止まり） / force: 未確認のまま強行する（炎上）
/** burned: 押し通して炎上 / mitigated: 条件で被害を小さく抑えた / avoided: 取り下げて炎上を回避 */
export type RiskRecheckOutcome = 'burned' | 'mitigated' | 'avoided';

export interface RiskRecheckOption {
  id: RiskRecheckChoiceId;
  label: string;
  summary: string;
}

/** 再確認の結果（ExecutiveAnswerResult.riskRecheck） */
export interface RiskRecheckResult {
  choiceId: RiskRecheckChoiceId;
  outcome: RiskRecheckOutcome;
  /** 帰結の出典（scenario.burnoutIfs の ID。案件側の直接記述・汎用文なら未設定） */
  burnoutIfId?: string;
  monthsLater: number;
  title: string;
  /** リザルトに出す「数ヶ月後…」の帰結文（回避なら「取り下げなければ…」の仮定文） */
  aftermathText: string;
  lesson: string;
  /** 根拠パネルのうち、会議の時点で取得済みだったもの（回避・軽減の理由。どの証言が効いたか） */
  heldEvidencePanelIds: string[];
  /** 根拠パネルの候補（全体） */
  safeguardPanelIds: string[];
}

/** リザルト表示用: 危険な方針ごとの再確認の帰結 */
export interface RiskAftermathView extends RiskRecheckResult {
  questionId: string;
  questionOrder: number;
  policyLabel: string;
  /** 効いた証言（取得済み根拠パネルの正式タイトル） */
  heldEvidenceTitles: string[];
  /** 聞き出せていなかった根拠（未取得パネルの霧見出し） */
  missingEvidenceTitles: string[];
}

export interface ExecutiveQuestion {
  id: string;
  order: 1 | 2 | 3;
  theme: ExecutiveTheme;
  questionText: string;
  policies: ExecutivePolicyOption[];
  meeting: ExecutiveMeeting;
}

export interface TransferMiniQuiz {
  prompt: string;
  choices: Array<{
    id: string;
    label: string;
    isCorrect: boolean;
    explanation: string;
  }>;
}

export interface NemawashiConfig {
  executiveCharacterId: string;
  stakeholders: NemawashiStakeholder[];
  executiveQuestions: ExecutiveQuestion[];
  /** パネルID／お墨付きID → 手札表示用の顔 */
  cardFaces: Record<string, MeetingCardFace>;
  transferQuiz: TransferMiniQuiz;
}

export interface AcquiredEndorsement {
  endorsementId: string;
  stakeholderId: string;
  /** conditional 由来なら true（再訪で allied になると false に更新される） */
  conditional: boolean;
}

export type NemawashiTurnKind = 'visit' | 'recover' | 'executive' | 'card_play';

export interface NemawashiTurnLog {
  kind: NemawashiTurnKind;
  /** 訪問・追加確認の相手ID、または社長質問ID */
  targetId: string;
  summary: string;
  dialogue: string;
  coaching: string;
  usedSpareAction: boolean;
}

export interface NemawashiSessionState {
  scenarioId: string;
  stakeholderStates: Record<string, StakeholderStatus>;
  visitedStakeholderIds: string[];
  /** 予備手の残り（初期値1。再訪・追加確認で共有消費） */
  spareActionsLeft: number;
  endorsements: AcquiredEndorsement[];
  recoveredPanelIds: string[];
  panelStates: Record<string, PanelRevealState>;
  executiveResults: ExecutiveAnswerResult[];
  /** 軟化済みで勝負どころ3択の回答待ちの相手ID（部長ID／社長の質問ID） */
  softenedIds: string[];
  /** 社長質問ごとにぶつけた根拠カードID（最大 MAX_EXECUTIVE_EVIDENCE） */
  executivePlays: Record<string, string[]>;
  /** 相手（部長ID／社長の質問ID）ごとに「刺さった」光るワードID。合意済みバッジの表示に使う */
  hitHookIds: Record<string, string[]>;
  /**
   * 仲間集め: 語句が2つ以上ある相手について、今回の切り返しで刺さり済みの語句ID（全語句そろうと軟化してクリア）。
   * 再挑戦では空から数え直す。未設定（旧セーブ）は空扱い。
   */
  pendingHookHits?: Record<string, string[]>;
  /** 社長の質問ID → 決裁者の追及に助け舟を出した味方の部長ID（味方がいなければ未設定） */
  assistedBy: Record<string, string>;
  /** 勝ち取った『プロジェクト合意書』の条項（相手ごとに最新の1行） */
  agreements: MeetingAgreement[];
  logs: NemawashiTurnLog[];
  /** 聞き込みで発生させた作業の時間差の影響（ADR-0011。未設定なら従来どおり） */
  workloadEffects?: NemawashiWorkloadEffects;
  /** 危険な方針を選び、再確認3択の回答待ちの社長質問ID（ADR-0009 追補。未設定なら待ちなし） */
  pendingRiskRecheckId?: string;
  /** 照合を選んだが必要証言が未取得で、延期／強行の再選択待ちの質問ID（勝手に強行させない。P0-1） */
  unverifiedRiskRecheckId?: string;
  /**
   * 仲間集めの切り返しで外した（miss）履歴（ADR-0017）。rejected・partial・3択の失敗は含まない。
   * 未設定（旧セーブ）は0回扱い。
   */
  stakeholderMisses?: StakeholderMissRecord[];
  /** 決裁の切り返しで外した履歴（減点はしない。2回目以降の返答の言い回しを変えるためだけに使う） */
  executiveMisses?: ExecutiveMissRecord[];
  /**
   * 聞き込みからの引き継ぎで決まった相手ごとの冒頭の状態（ADR-0018）。表示と懸念の差し替えだけに使い、
   * 訪問済み・お墨付き・正式な合意・味方数・横槍／助け舟の判定には使わない。未設定（旧状態）は従来どおり。
   */
  stakeholderEntries?: Record<string, StakeholderEntryState>;
  /**
   * 「話し合いの余裕」の消費数（ADR-0019）。キーは仲間集めの相手ID／決裁の質問ID。
   * 答えられるカードがあるのに外した切り返しと、仲間集めの3択の bad で1ずつ増える。画面切替・再訪・途中の正答では戻らない。
   * 採点（ADR-0017 の減点）は stakeholderMisses のまま。未設定（旧状態）は全員0扱い。
   */
  tensionSpent?: Record<string, number>;
  /** 余裕を使い切って打ち切った相手／懸念（ADR-0019）。打ち切り後はエンジンも操作を受け付けない */
  closedTopics?: Record<string, TopicClosure>;
}

/** 話し合いの打ち切り（ADR-0019） */
export interface TopicClosure {
  kind: 'stakeholder' | 'executive';
  /** 打ち切った理由（いまは「論点のずれが続いた」だけ） */
  reason: 'tension_exhausted';
  /** 仲間集め: 打ち切り時点の到達点（既に条件付き合意があれば conditional のまま維持） */
  keptStatus?: StakeholderStatus;
}

/** 1回の操作での「話し合いの余裕」の変化（ADR-0019）。案件が打ち切り対象外（チュートリアル）なら未設定 */
export interface TensionUpdate {
  /** この操作のあとの消費数（0〜limit） */
  spent: number;
  limit: number;
  /** この操作で余裕を1つ使った */
  consumed: boolean;
  /** この操作で話し合いが打ち切られた */
  closed: boolean;
}

/** 話題の決着・打ち切りのあとに一度だけ出す振り返り（ADR-0019） */
export interface TalkReflection {
  /** 相手の関心（中立な論点名） */
  interest: string;
  /** 自分が出した根拠（外した札の見出し。なければ空） */
  evidence: string[];
  /** 噛み合わなかった点（論点ごとの解説。正解カード名・未取得の数値は含まない） */
  mismatch: string;
  closed: boolean;
}

/** 仲間集めで懸念に合わないカードを出した1回分（ADR-0017） */
export interface StakeholderMissRecord {
  stakeholderId: string;
  /** 外した（相手が反応した）反論語句ID */
  hookId: string;
  cardId: string;
}

/** 決裁の切り返しで外した記録（減点なし。返答の言い回しを変えるためだけ） */
export interface ExecutiveMissRecord {
  questionId: string;
  hookId: string;
  cardId: string;
}

/** 「懸念への応答精度」による総合点の減点とランク上限の内訳（ADR-0017） */
export interface ResponseAccuracyBreakdown {
  missCount: number;
  /** 減点前の総合点（＝決裁承認メーターの最終値） */
  baseScore: number;
  /** 総合点から引いた点（0〜12） */
  penalty: number;
  baseRank: NemawashiRank;
  /** ミス回数によるランク上限（0回なら未設定） */
  rankCap?: NemawashiRank;
}

/** 合意書の1条項。full は赤ハンコ（印）、conditional は条件付き（△）の押印 */
export interface MeetingAgreement {
  /** 部長ID／社長の質問ID */
  sourceId: string;
  kind: 'stakeholder' | 'executive';
  /** 誰との合意か（表示用の短いラベル。例: 情シス / 🛡️統制） */
  partyLabel: string;
  /** 合意した条件（プレイヤーが選んだ決め手の文面） */
  clause: string;
  /** 条項の見出し（例: 公開条件）。未設定のときは相手ラベルだけを出す */
  articleTitle?: string;
  seal: 'full' | 'conditional';
  /** リザルト表示用: 炎上した懸念の条項（撤回扱い）。会議中の状態には付けない */
  revoked?: boolean;
}

/** 会議で「いま見ている相手」の指定（部長ID／社長の質問ID） */
export interface MeetingTarget {
  kind: 'stakeholder' | 'executive';
  id: string;
}

/** 候補枠に並べる1枚。locked は前半で発掘できなかった事実の🔒カード（ぶつけられない） */
export interface MeetingCandidateCard {
  cardId: string;
  locked: boolean;
  /** locked のとき、カード表面に出す曖昧な見出し（パネルの fogTitle） */
  fogTitle?: string;
  /** locked かつ予備1手が残っていて、追加確認で取り戻せる場合の担当者ID */
  recoveryStakeholderId?: string;
}

/** 会議テーブルでの立場バッジ */
export type MeetingStance = 'oppose' | 'wait' | 'ally';

export type MeetingPlayOutcome = 'hit' | 'miss' | 'rejected';

/**
 * 相手の返答の種類（engine/meetingFeedback.ts が生成）。
 * acknowledge=初めて論点に答えた / acknowledge_with_concern=認めた点＋残る懸念（仲間集め） /
 * all_concerns_answered=複数論点の最後に答えた（仲間集め） / add_point=決裁で別論点に2枚目 /
 * reinforce=決裁で同じ論点の補強 / mismatch=外れ / repeat=答え済みの論点の出し直し（仲間集め） /
 * guidance=重複・未所持などの操作案内（rejected）
 */
export type MeetingFeedbackKind =
  | 'acknowledge'
  | 'acknowledge_with_concern'
  | 'all_concerns_answered'
  | 'add_point'
  | 'reinforce'
  | 'mismatch'
  | 'repeat'
  | 'guidance';

/** 反論語句にカードをぶつけた結果（state は新しいオブジェクト） */
export interface MeetingPlayResult {
  state: NemawashiSessionState;
  outcome: MeetingPlayOutcome;
  /** 自分の発言（プレビュー帯と同じ文面） */
  playerLine: string;
  /** 相手のリアクション（meetingFeedback の生成文。NPC表示・ログと同じ文） */
  reaction: string;
  coaching: string;
  /** 返答の種類（meetingFeedback） */
  feedbackKind: MeetingFeedbackKind;
  /** 返答時の相手の表情（meetingFeedback） */
  expression: Expression;
  /** 社長への切り返しで、反対の部長が横槍を入れたか */
  interrupted: boolean;
  interjectorId?: string;
  /** 社長に事実カードが刺さったあとの追及（厳しいツッコミ）。部長への切り返しでは未設定 */
  secondStrike?: string;
  /** 味方の部長が追及に入れる助け舟。味方がいなければ未設定（自動クリアにはならない） */
  assist?: { stakeholderId: string; line: string };
  /** 助け舟がなかったときのコーチング */
  noAssistCoaching?: string;
  rejectedReason?: string;
  /**
   * 仲間集めで語句が2つ以上ある相手に、まだ刺さっていない語句が残っている（outcome は 'hit' のまま、軟化はしない）。
   * reaction は刺さった語句の followUp（相手が残りの懸念を切り出す台詞）。
   */
  partial?: boolean;
  /** 部長への切り返しで、まだ刺さっていない語句ID（軟化したら空配列） */
  remainingHookIds?: string[];
  /** 仲間集めの miss で増えた「懸念への応答精度」の減点（上限到達後は0）。miss 以外は未設定 */
  accuracyPenaltyDelta?: number;
  /**
   * 仲間集めの miss のうち、残っている懸念に答えられる事実が手札に1枚もなかった（答えようがない）もの。
   * 選び方の誤りではないので応答精度の減点・記録はしない
   */
  unanswerable?: boolean;
  /** 「話し合いの余裕」の変化（ADR-0019）。打ち切り対象外の案件・rejected では未設定 */
  tension?: TensionUpdate;
  /** 打ち切り・決着後の振り返り（ADR-0019。外しがあった話題で一度だけ） */
  talkReflection?: TalkReflection;
}

/**
 * 手札トレイの「🫥 根拠はまだない（正直に伝える）」を選んだ結果（state は新しいオブジェクト）。
 * 既存の「答えようがない外し」と同じ扱いで、応答精度の減点も話し合いの余裕の消費もしない。
 * 仲間集め=その相手は保留（既にある条件付き合意は維持）で次の相手へ。決裁=未確認を明示して3択へ（openExecutiveWithoutEvidence）
 */
export interface NoEvidenceResult {
  state: NemawashiSessionState;
  ok: boolean;
  /** FDE の発言 */
  playerLine: string;
  /** 相手の返答（仲間集め=口調に合わせた保留の返答／決裁=決裁者が未確認の前提で受ける） */
  reaction: string;
  coaching: string;
  expression: Expression;
  /** 仲間集め: 伝えたあとの相手の状態 */
  status?: StakeholderStatus;
  rejectedReason?: string;
}

/** visit / recover の結果（state は新しいオブジェクト） */
export interface NemawashiActionResult {
  state: NemawashiSessionState;
  ok: boolean;
  status?: StakeholderStatus;
  dialogue: string;
  coaching: string;
  /** hold 時に足りなかったパネルID */
  missingPanelIds: string[];
  /** conditional 時に未達だった前提の味方ID */
  missingAllyIds: string[];
  newEndorsementId?: string;
  /** 失敗理由（予備手切れ等） */
  rejectedReason?: string;
  /** 「話し合いの余裕」の変化（ADR-0019。仲間集めの3択のみ） */
  tension?: TensionUpdate;
  /** 打ち切り・決着後の振り返り（ADR-0019） */
  talkReflection?: TalkReflection;
}

export type ExecutiveGrade = 'perfect' | 'good' | 'conditional_pass' | 'fail';

export interface ExecutiveAnswerResult {
  questionId: string;
  policyId: string;
  scopeKind: ExecutiveScopeKind;
  grade: ExecutiveGrade;
  /** 味方の助け舟を受けて完全突破（perfect）した */
  comboTriggered: boolean;
  comboAllyCharacterId?: string;
  dialogue: string;
  coaching: string;
  isDangerous: boolean;
  missingPanelIds: string[];
  evidenceIds: string[];
  score: number;
  /** 危険な方針の再確認の結果（ADR-0009 追補）。未設定なら再確認前（従来どおりの判定） */
  riskRecheck?: RiskRecheckResult;
}

export interface ExecutiveAnswerOutput {
  state: NemawashiSessionState;
  result: ExecutiveAnswerResult;
}

export type NemawashiDecision = 'approved' | 'limited_pilot' | 'investigation' | 'hold';
export type NemawashiRank = 'S' | 'A' | 'B' | 'C' | 'F';

export interface CausalReflection {
  headline: string;
  whatHappened: string;
  betterMove: string;
  whatWorked: string;
}

export interface NemawashiFinalSummary {
  decision: NemawashiDecision;
  score: number;
  rank: NemawashiRank;
  alliedCount: number;
  comboCount: number;
  /** 勝ち取った『プロジェクト合意書』 */
  agreements: MeetingAgreement[];
  reflection: CausalReflection;
  transferQuiz: TransferMiniQuiz;
  /** 調べ方の振り返り（ADR-0011。workload のある案件のみ） */
  workloadNotes?: string[];
  /** 危険な方針の再確認の帰結（「数ヶ月後…」／回避の理由）。再確認した方針がなければ空 */
  riskAftermaths: RiskAftermathView[];
  /** 懸念への応答精度の内訳（ADR-0017）。score / rank は適用後の値 */
  responseAccuracy: ResponseAccuracyBreakdown;
}
