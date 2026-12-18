import { describe, expect, it } from 'vitest';
import { COMMON_CARDS_BY_ID } from '@/data/commonCards';
import { buildCommonInterrupts } from '@/data/commonInterrupts';
import { CASE_00_TUTORIAL_SCENARIO } from '@/data/cases/case00_tutorial/scenario';
import { planInterrupt, getHighRiskGuide, isTargetResolved, isConversationTreeChild } from '../cardHearingEngine';
import {
  applyHearingOutcome,
  buildDebriefReport,
  cardHearingEngine,
  createInitialHearingState,
  evaluateFinalResult,
  evaluateObjection,
  evaluateProposal,
  getLevelInfo,
  getInterruptChoicesForDisplay,
  getQuestionChoices,
  resolveChoiceRecovery,
  getSRankBlockers,
  isProposalOptionUnlocked,
  normalizeDialogueBody,
  normalizeVoiceUtterance,
  previewHearingQuestion,
  resolveAiTurnFallback,
  resolveInterruptChoice,
  sanitizeAiTurnResponse,
  shuffleQuestionChoicesForDisplay,
  wrapDialogueQuote,
} from '@/engine';
import {
  PROGRESS_SCHEMA_VERSION,
  type CaseScenario,
  type HearingInput,
  type HearingSessionState,
  type InterruptEvent,
  type LevelRule,
  type PlayerProgress,
  type SkillCard,
} from '@/types';

const MOCK_COMMON_CARDS: SkillCard[] = [
  {
    id: 'probe_detail',
    name: '具体的には？',
    shortName: '具体化',
    scope: 'common',
    category: 'probe',
    apCost: 1,
    riskLevel: 'low',
    unlockLevel: 1,
    description: '曖昧語を具体化',
    effectSummary: '曖昧語を深掘り',
    actionPreview: '曖昧な表現の回数・時間・具体例を掘り下げて確認します',
    exampleUtterance: '具体的にどの作業が一番重いですか？',
    icon: 'Search',
  },
  {
    id: 'card_summarize',
    name: '整理・合意形成',
    shortName: '要約確認',
    scope: 'common',
    category: 'rapport_struct',
    apCost: 1,
    riskLevel: 'low',
    unlockLevel: 1,
    description: '輪郭の言語化確定＆節目の中間サマリー',
    effectSummary: 'hinted確定 / 新発見2件以上で信頼+12',
    actionPreview:
      '引き出した手がかりを言語化して確定するか、新発見2件以上の節目で中間整理します',
    exampleUtterance: 'ここまでの認識を整理させてください。',
    icon: 'Handshake',
    canUseWithoutTarget: true,
    defaultTrustDelta: 12,
  },
];

const MOCK_CASE_CARDS: SkillCard[] = [
  {
    id: 'where_data',
    name: 'データはどこにある？',
    shortName: 'データ所在',
    scope: 'case',
    caseId: 'mock_case',
    category: 'tech_constraint',
    apCost: 1,
    riskLevel: 'low',
    unlockLevel: 1,
    description: 'データの所在を確認',
    effectSummary: 'データ表層を開示',
    actionPreview: '過去データの保管場所と管理方法の所在を確認します',
    exampleUtterance: '過去データはどこに保存されていますか？',
    icon: 'Database',
    comboGroup: 'data',
  },
  {
    id: 'data_quality',
    name: 'データ品質スキャン',
    shortName: 'データ品質',
    scope: 'case',
    caseId: 'mock_case',
    category: 'tech_constraint',
    apCost: 2,
    riskLevel: 'low',
    unlockLevel: 2,
    description: 'データの形式と汚れを精査',
    effectSummary: 'hintedからチェイン突破',
    actionPreview: '実ファイルの形式・手書きメモ・欠損などのデータ品質を精査します',
    exampleUtterance: '実際のファイル形式を見せていただけますか？',
    icon: 'FileSearch',
    condition: { prefersHintedTarget: true },
    comboGroup: 'data',
  },
  {
    id: 'field_voice',
    name: '現場の本音ヒアリング',
    shortName: '現場本音',
    scope: 'case',
    caseId: 'mock_case',
    category: 'rapport_struct',
    apCost: 1,
    riskLevel: 'low',
    unlockLevel: 2,
    description: '信頼高で現場抵抗を暴く',
    effectSummary: '信頼60以上で解放',
    actionPreview: '現場担当者が新ツール導入に対して抱える本音や懸念を聞き出します',
    exampleUtterance: '現場の方が一番不安に思っていることは何でしょう？',
    icon: 'Users',
    condition: { minTrust: 60 },
  },
  {
    id: 'need_ai',
    name: 'それ、本当にAI要ります？',
    shortName: 'AI要否',
    scope: 'case',
    caseId: 'mock_case',
    category: 'hypothesis',
    apCost: 2,
    riskLevel: 'high',
    unlockLevel: 1,
    description: 'ハイリスク技術ツッコミ',
    effectSummary: '根拠ありで一撃ブレイク',
    actionPreview: '生成AIが本当に適切か、ルールベースとの切り分けを根拠付きで問います',
    exampleUtterance: '固定ルール計算ならAIよりロジック実装の方が安全では？',
    icon: 'Zap',
    condition: {
      requiresEvidenceForSafeUse: true,
      unsafeTrustPenalty: -20,
    },
  },
  {
    id: 'mvp_scope',
    name: 'MVPスコープ切り出し',
    shortName: 'MVP切出',
    scope: 'case',
    caseId: 'mock_case',
    category: 'hypothesis',
    apCost: 2,
    riskLevel: 'mid',
    unlockLevel: 3,
    description: '解放パネル3枚以上で突破口を生成',
    effectSummary: 'パネル3枚以上で突破口',
    actionPreview: '集めた要件を束ねて全員が合意できる初期MVPスコープを提案します',
    exampleUtterance: 'まずは既存業務に横付けするMVPから始めましょう。',
    icon: 'Target',
    canUseWithoutTarget: true,
    condition: { minUnlockedPanels: 3 },
  },
];

const MOCK_CARDS: SkillCard[] = [...MOCK_COMMON_CARDS, ...MOCK_CASE_CARDS];

const CARDS_BY_ID: Record<string, SkillCard> = Object.fromEntries(
  MOCK_CARDS.map((c) => [c.id, c])
);

const MOCK_LEVEL_RULES: LevelRule[] = [
  { level: 1, requiredExp: 0, title: '見習いFDE', deckCapacity: 6 },
  { level: 2, requiredExp: 80, title: '現場FDE', deckCapacity: 7 },
  { level: 3, requiredExp: 200, title: 'シニアFDE', deckCapacity: 8 },
  { level: 4, requiredExp: 360, title: 'リードFDE', deckCapacity: 9 },
  { level: 5, requiredExp: 550, title: 'マスターFDE', deckCapacity: 10 },
];

const MOCK_SCENARIO: CaseScenario = {
  id: 'mock_case',
  stageNumber: 1,
  title: 'テスト案件',
  subtitle: 'テスト用モック',
  difficulty: 1,
  recommendedLevel: 1,
  brief: {
    caseCode: 'CASE 00',
    clientName: 'テスト株式会社',
    industry: '製造',
    senderName: '山田',
    senderTitle: '営業部長',
    emailSubject: 'AIを入れたい',
    emailBody: '見積をAI化したいです',
    budgetHint: '300万円',
    deadlineHint: '5週間',
    meetingGoal: '真因と地雷を暴く',
  },
  characters: [
    {
      id: 'yamada',
      name: '山田',
      title: '営業部長',
      role: 'sponsor',
      avatarSeed: 'yamada',
      accentColor: '#2563eb',
      personality: '焦っている',
    },
  ],
  commonCardIds: MOCK_COMMON_CARDS.map((c) => c.id),
  caseCards: MOCK_CASE_CARDS,
  maxAp: 8,
  initialTrust: 50,
  maxTrust: 100,
  panels: [
    {
      id: 'p_root',
      code: 'P-01',
      category: 'root_cause',
      severity: 'core',
      fogTitle: '本当のボトルネック？',
      hintText: '検索に時間がかかっている様子',
      title: '過去案件検索が週8時間',
      summary: '作成より検索が重い',
      proposalExcerpt: '類似見積検索の高速化',
      comboGroup: 'data',
      aiCriteria: {
        discoveryCriteria: '週8時間の検索負荷を引き出す',
        hintCriteria: '作業の内訳に触れる',
        forbiddenSpoiler: '最初から検索が問題と言わない',
      },
    },
    {
      id: 'p_data_mine',
      code: 'LM-01',
      category: 'landmine',
      severity: 'critical_landmine',
      fogTitle: '過去データの状態？',
      hintText: '共有フォルダにファイルが散在',
      title: 'スキャンPDFと手書きメモ地獄',
      summary: '構造化されていないデータ',
      proposalExcerpt: 'PDF前処理とスコープ限定',
      comboGroup: 'data',
      aiCriteria: {
        discoveryCriteria: 'スキャンPDFと手書きを暴く',
        hintCriteria: '共有フォルダに触れる',
        forbiddenSpoiler: '手書きメモを先に言わない',
      },
    },
    {
      id: 'p_ai_mine',
      code: 'LM-02',
      category: 'landmine',
      severity: 'critical_landmine',
      fogTitle: 'AIの使いどころ？',
      hintText: '単価計算は厳密ルール',
      title: '価格計算にLLMは赤字リスク',
      summary: 'ルールベース計算が必須',
      proposalExcerpt: '検索のみAI・計算は確定ロジック',
      aiCriteria: {
        discoveryCriteria: '計算ロジック分離を引き出す',
        hintCriteria: '計算ミスの懸念に触れる',
        forbiddenSpoiler: 'LLM不要と自分から言わない',
      },
    },
    {
      id: 'p_breakthrough',
      code: 'BT-01',
      category: 'breakthrough',
      severity: 'bonus',
      fogTitle: '全員が納得する着地点？',
      hintText: '段階導入の余地',
      title: '検索支援Co-pilot MVP',
      summary: '現場負担ゼロの検索支援',
      proposalExcerpt: '直近1年分の検索支援MVP',
      aiCriteria: {
        discoveryCriteria: 'MVP合意を引き出す',
        hintCriteria: '段階導入に触れる',
        forbiddenSpoiler: 'MVP案を先に出さない',
      },
    },
  ],
  statements: [
    {
      id: 'st_1',
      speakerId: 'yamada',
      topicLabel: '課題とデータ',
      text: '見積がすごく大変で、過去データは共有フォルダにあります。AIで自動計算したい。',
      initiallyVisible: true,
      targets: [
        {
          id: 't_root',
          phrase: 'すごく大変',
          panelId: 'p_root',
          effectiveCardIds: ['probe_detail'],
          questionChoices: {
            probe_detail: [
              {
                id: 'qc_root_best',
                utterance: '先週1週間で、見積作業のどの工程に何時間かかったか教えてください。',
                grade: 'best',
                coachingFeedback: '期間と工程を区切った定量質問で、真因まで一気に迫れました。',
              },
              {
                id: 'qc_root_ok',
                utterance: '見積って、どんな作業が大変なんですか？',
                grade: 'ok',
                dialogueOverride: 'いろいろありますが、全体的に手間ですね。',
                expressionOverride: 'neutral',
                trustDeltaOverride: -2,
                revealOverride: 'hinted',
                coachingFeedback: '範囲が広すぎて「いろいろ」で終わりました。期間や工程を区切りましょう。',
                recoveryChoices: [
                  {
                    id: 'rc_root_hit',
                    utterance: '『いろいろ』を区切らせてください。先週1週間で、見積のどの工程に何時間かかりましたか？',
                    isCorrect: true,
                    dialogue: '先週なら、過去案件の検索だけで週8時間かかっていました。',
                    expression: 'impressed',
                    trustDelta: 1,
                    revealTo: 'unlocked',
                    coachingFeedback: '相手の「いろいろ」を拾って期間と工程で区切り直せました。',
                  },
                  {
                    id: 'rc_root_miss',
                    utterance: '手間なのは分かります。ツールを入れれば楽になりませんか？',
                    isCorrect: false,
                    dialogue: 'ツールの話の前に、今の状況を整理させてください……。',
                    expression: 'guarded',
                    trustDelta: -3,
                    revealTo: 'hinted',
                    coachingFeedback: '相手の「いろいろ」を拾えず、解決策に飛びました。',
                  },
                ],
              },
              {
                id: 'qc_root_bad',
                utterance: 'それって単にやり方が悪いだけでは？',
                grade: 'bad',
                dialogueOverride: '……そんな言い方はないでしょう。',
                expressionOverride: 'angry',
                trustDeltaOverride: -14,
                coachingFeedback: '原因を決めつけると、相手は責められたと感じて口を閉ざします。',
              },
            ],
          },
          reactions: {
            probe_detail: {
              playerQuestion:
                '『すごく大変』とのことですが、見積作業は1週間あたり何時間ほどかかっていますか？',
              dialogue:
                '実は作成より過去案件の検索だけで週8時間かかっています。',
              expression: 'sweating',
              trustDelta: 5,
              revealTo: 'unlocked',
              unlockStatementIds: ['st_2'],
              feedbackTag: 'critical',
              cutInText: '真因発見！',
              coachingFeedback:
                '曖昧な「大変」を週次時間へ定量分解したことで、真のボトルネックが検索工程だと見抜けました！',
            },
          },
        },
        {
          id: 't_data',
          phrase: '共有フォルダ',
          panelId: 'p_data_mine',
          effectiveCardIds: ['data_quality'],
          partialCardIds: ['where_data'],
          reactions: {
            where_data: {
              dialogue: 'ええ、10年分の見積ファイルがフォルダにどっさり入ってます。',
              expression: 'neutral',
              trustDelta: 0,
              revealTo: 'hinted',
              feedbackTag: 'partial',
            },
            data_quality: {
              dialogue: '開いてみるとPDFと手書きメモばかりでした…',
              expression: 'sweating',
              trustDelta: 5,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
            },
          },
          chainReactions: {
            data_quality: {
              dialogue: 'うっ…中身はスキャンPDFと手書き値引きメモだらけです！',
              expression: 'sweating',
              trustDelta: 5,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: 'データ地雷発見！',
            },
          },
        },
        {
          id: 't_ai',
          phrase: 'AIで自動計算',
          panelId: 'p_ai_mine',
          effectiveCardIds: ['need_ai'],
          highRiskSafeCondition: {
            requiredUnlockedPanelIds: ['p_root'],
          },
          reactions: {
            need_ai: {
              dialogue: '確かに！単価表の計算をAIに任せて赤字になったら大問題ですね！',
              expression: 'impressed',
              trustDelta: 10,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '一撃ブレイク！',
            },
          },
          unsafeReactions: {
            need_ai: {
              dialogue: 'まだ話も聞いていないのに否定しないでください！',
              expression: 'angry',
              trustDelta: -25,
              feedbackTag: 'landmine_hit',
            },
          },
        },
      ],
    },
    {
      id: 'st_2',
      speakerId: 'yamada',
      topicLabel: '本音',
      text: '実はベテランが少し警戒していまして…',
      initiallyVisible: false,
      targets: [],
    },
  ],
  globalCardActions: [
    {
      cardId: 'mvp_scope',
      minUnlockedPanels: 3,
      oncePerStage: true,
      reaction: {
        dialogue: 'その検索支援MVPなら現場も納得します！',
        expression: 'impressed',
        trustDelta: 15,
        additionalPanelUpdates: [
          { panelId: 'p_breakthrough', revealTo: 'unlocked' },
        ],
        feedbackTag: 'critical',
        cutInText: '突破口！',
      },
    },
  ],
  proposalChapters: [
    {
      slotId: 'approach',
      chapterNumber: 1,
      label: 'AIの使いどころ',
      promptQuestion: '生成AIを業務のどこに使う構成を提案する？',
      options: [
        {
          id: 'opt_app_risky',
          chapterId: 'approach',
          title: '生成AIで全自動見積システムを構築',
          summary: '価格計算までLLMに任せる初期要望どおりの案。',
          requiredPanelIds: [],
          grade: 'risky',
          score: 10,
          persuasionStars: 1,
          riskNote: 'LLMの誤計算で赤字見積を出す危険があります。',
        },
        {
          id: 'opt_app_acc',
          chapterId: 'approach',
          title: '類似見積のAI検索ツール（計算は手動）',
          summary: '週8時間の検索負荷に絞った堅実な改善案。',
          requiredPanelIds: ['p_root'],
          grade: 'accepted',
          score: 30,
          persuasionStars: 3,
          evidenceBadge: '根拠: P-01',
        },
        {
          id: 'opt_app_best',
          chapterId: 'approach',
          title: '検索はRAG × 計算は単価ルール式のハイブリッド設計',
          summary: '検索高速化と誤計算ゼロを両立するFDE真打アーキテクチャ。',
          requiredPanelIds: ['p_root', 'p_ai_mine'],
          grade: 'best',
          score: 50,
          persuasionStars: 5,
          evidenceBadge: '根拠: P-01 + LM-02',
          targetObjectionSpeaker: '社長の反論に特効！',
        },
      ],
    },
    {
      slotId: 'scope',
      chapterNumber: 2,
      label: 'データ範囲＆MVP',
      promptQuestion: '過去データと初期スコープをどう切り出す？',
      options: [
        {
          id: 'opt_scp_risky',
          chapterId: 'scope',
          title: '10年分の共有フォルダを丸ごと学習',
          summary: '全データを一括投入する無謀な一括導入案。',
          requiredPanelIds: [],
          grade: 'risky',
          score: 10,
          persuasionStars: 1,
          riskNote: 'スキャンPDFと手書きメモ地獄で開発が凍結します。',
        },
        {
          id: 'opt_scp_best',
          chapterId: 'scope',
          title: '10年分PDFは捨て、直近2年Excel集中でMVP必達',
          summary: 'データ品質を踏まえて現実的なMVPに絞り込む真打案。',
          requiredPanelIds: ['p_data_mine'],
          grade: 'best',
          score: 50,
          persuasionStars: 5,
          evidenceBadge: '根拠: LM-01',
          targetObjectionSpeaker: '営業部長の反論に特効！',
        },
      ],
    },
  ],
  synergies: [
    {
      id: 'syn_1',
      requiredOptionIds: ['opt_app_best', 'opt_scp_best'],
      bonusScore: 15,
      label: '現場最適化ハイブリッドMVP',
      description: '検索分離×データスコープ絞込の黄金構成！',
    },
  ],
  objections: [
    {
      id: 'obj_1',
      order: 1,
      speakerId: 'yamada',
      argument: 'AI全自動じゃないのか？',
      weaknessHint: '赤字リスクの根拠を出そう',
      counterPanelIds: ['p_ai_mine'],
      requiredEvidenceCount: 1,
      successCutIn: '根拠あり！',
      successDialogue: '確かに赤字見積は困るな…納得だ。',
      failDialogue: 'それだけでは納得できん！',
      trustPenalty: -20,
      trustReward: 10,
    },
    {
      id: 'obj_2',
      order: 2,
      speakerId: 'yamada',
      argument: '過去10年分全部入れないと使えないのでは？',
      weaknessHint: '真因とデータ実態の2枚を出そう',
      counterPanelIds: ['p_root', 'p_data_mine'],
      requiredEvidenceCount: 2,
      successCutIn: '完全論破！',
      successDialogue: 'ぐうの音も出ない。それで進めよう！',
      partialSuccessDialogue: '一理あるがもう一押し欲しいな…',
      failDialogue: '根拠が足りないな。',
      trustPenalty: -20,
      trustReward: 15,
    },
  ],
  burnoutIfs: [
    {
      id: 'burn_data',
      triggerMissingPanelIds: ['p_data_mine'],
      monthsLater: 2,
      title: 'スキャンPDF地獄で開発凍結',
      summary: 'データ前処理に想定外の工数',
      story: '着工2ヶ月後、手書きPDFが読み取れずプロジェクト凍結。',
      lesson: 'データ品質は必ず現物確認する',
      recommendedCardId: 'data_quality',
    },
    {
      id: 'burn_ai_in_proposal',
      triggerMissingPanelIds: ['p_ai_mine'],
      checkMode: 'in_proposal',
      monthsLater: 3,
      title: '提案方針に計算分離を入れ忘れ赤字見積事故',
      summary: '聞き出したのに提案へ反映漏れ',
      story: 'ヒアリングで見抜いたのに、全自動提案にしてしまい誤計算事故。',
      lesson: '発掘した地雷は提案戦略カードに必ず反映する',
      recommendedCardId: 'need_ai',
    },
  ],
  baseExpReward: 100,
};

describe('cardHearingEngine', () => {
  it('canPlayCard checks AP, minTrust, and minUnlockedPanels', () => {
    const state = createInitialHearingState(
      MOCK_SCENARIO,
      MOCK_CARDS.map((c) => c.id)
    );

    expect(
      cardHearingEngine.canPlayCard?.(
        state,
        CARDS_BY_ID.probe_detail!,
        MOCK_SCENARIO
      ).playable
    ).toBe(true);

    const trustCheck = cardHearingEngine.canPlayCard?.(
      state,
      CARDS_BY_ID.field_voice!,
      MOCK_SCENARIO
    );
    expect(trustCheck?.playable).toBe(false);
    expect(trustCheck?.reason).toContain('まだ警戒されており');

    const panelCheck = cardHearingEngine.canPlayCard?.(
      state,
      CARDS_BY_ID.mvp_scope!,
      MOCK_SCENARIO
    );
    expect(panelCheck?.playable).toBe(false);
    expect(panelCheck?.reason).toContain('事実をあと');

    const lowApState = { ...state, remainingAp: 1 };
    const apCheck = cardHearingEngine.canPlayCard?.(
      lowApState,
      CARDS_BY_ID.data_quality!,
      MOCK_SCENARIO
    );
    expect(apCheck?.playable).toBe(false);
    expect(apCheck?.reason).toContain('AP');
  });

  it('prevents summarize spam on turn 1 / locked targets, and rewards proper timing', async () => {
    let state = createInitialHearingState(
      MOCK_SCENARIO,
      MOCK_CARDS.map((c) => c.id)
    );

    // 1. 開幕ぶっぱ（全体サマリー・新発見0件）は逆効果ペナルティ！
    const openingSpam = await cardHearingEngine.resolveTurn(
      state,
      { mode: 'card', cardId: 'card_summarize' },
      MOCK_SCENARIO,
      CARDS_BY_ID
    );
    expect(openingSpam.feedbackTag).toBe('miss');
    expect(openingSpam.trustDelta).toBe(-8);
    expect(openingSpam.panelUpdates).toHaveLength(0);
    expect(openingSpam.coachingFeedback).toContain('2件以上');

    // 2. 未聴取（locked）ターゲットへの整理・合意形成先打ちも逆効果ペナルティ！
    const lockedTargetSpam = await cardHearingEngine.resolveTurn(
      state,
      {
        mode: 'card',
        cardId: 'card_summarize',
        statementId: 'st_1',
        targetId: 't_data',
      },
      MOCK_SCENARIO,
      CARDS_BY_ID
    );
    expect(lockedTargetSpam.feedbackTag).toBe('miss');
    expect(lockedTargetSpam.trustDelta).toBe(-8);
    expect(lockedTargetSpam.panelUpdates).toHaveLength(0);

    // 3. 1件目: where_data で p_data_mine を hinted にする
    const out1 = await cardHearingEngine.resolveTurn(
      state,
      {
        mode: 'card',
        cardId: 'where_data',
        statementId: 'st_1',
        targetId: 't_data',
      },
      MOCK_SCENARIO,
      CARDS_BY_ID
    );
    state = applyHearingOutcome(
      state,
      {
        mode: 'card',
        cardId: 'where_data',
        statementId: 'st_1',
        targetId: 't_data',
      },
      out1,
      CARDS_BY_ID,
      MOCK_SCENARIO
    );

    // 4. 専用の整理・合意形成 chain が無い hinted ターゲットは確定させず hinted 維持（未聴取の数値・結論の先回り防止）
    const targetConfirm = await cardHearingEngine.resolveTurn(
      state,
      {
        mode: 'card',
        cardId: 'card_summarize',
        statementId: 'st_1',
        targetId: 't_data',
      },
      MOCK_SCENARIO,
      CARDS_BY_ID
    );
    expect(targetConfirm.feedbackTag).toBe('partial');
    expect(targetConfirm.trustDelta).toBe(0);
    expect(targetConfirm.panelUpdates).toHaveLength(0);
    expect(targetConfirm.coachingFeedback).toContain('重要な地雷論点');
    state = applyHearingOutcome(
      state,
      {
        mode: 'card',
        cardId: 'card_summarize',
        statementId: 'st_1',
        targetId: 't_data',
      },
      targetConfirm,
      CARDS_BY_ID,
      MOCK_SCENARIO
    );

    // 5. 2件目の発見（p_root）を引き出す
    const out2 = await cardHearingEngine.resolveTurn(
      state,
      {
        mode: 'card',
        cardId: 'probe_detail',
        statementId: 'st_1',
        targetId: 't_root',
      },
      MOCK_SCENARIO,
      CARDS_BY_ID
    );
    state = applyHearingOutcome(
      state,
      {
        mode: 'card',
        cardId: 'probe_detail',
        statementId: 'st_1',
        targetId: 't_root',
      },
      out2,
      CARDS_BY_ID,
      MOCK_SCENARIO
    );

    // 6. 新規発見2件（p_data_mine, p_root）溜まった節目で全体サマリー → 成功（信頼+12、lastSummarizedPanelIds更新）
    const goodSummary = await cardHearingEngine.resolveTurn(
      state,
      { mode: 'card', cardId: 'card_summarize' },
      MOCK_SCENARIO,
      CARDS_BY_ID
    );
    expect(goodSummary.feedbackTag).toBe('rapport');
    expect(goodSummary.trustDelta).toBe(12);
    expect(goodSummary.panelUpdates).toHaveLength(0);
    state = applyHearingOutcome(
      state,
      { mode: 'card', cardId: 'card_summarize' },
      goodSummary,
      CARDS_BY_ID,
      MOCK_SCENARIO
    );
    expect(state.lastSummarizedPanelIds).toHaveLength(2);

    // 7. 直後に新発見ゼロで全体サマリー連打 → 逆効果ペナルティ！
    const repeatSpam = await cardHearingEngine.resolveTurn(
      state,
      { mode: 'card', cardId: 'card_summarize' },
      MOCK_SCENARIO,
      CARDS_BY_ID
    );
    expect(repeatSpam.feedbackTag).toBe('miss');
    expect(repeatSpam.trustDelta).toBe(-8);
  });

  it('produces playerQuestion and coachingFeedback (custom and fallback) and saves them to logs', async () => {
    let state = createInitialHearingState(
      MOCK_SCENARIO,
      MOCK_CARDS.map((c) => c.id)
    );

    const input1 = {
      mode: 'card' as const,
      cardId: 'probe_detail',
      statementId: 'st_1',
      targetId: 't_root',
    };
    const out1 = await cardHearingEngine.resolveTurn(
      state,
      input1,
      MOCK_SCENARIO,
      CARDS_BY_ID
    );
    expect(out1.playerQuestion).toContain('1週間あたり何時間');
    expect(out1.coachingFeedback).toContain('定量分解');
    state = applyHearingOutcome(state, input1, out1, CARDS_BY_ID, MOCK_SCENARIO);
    expect(state.logs[0]?.playerQuestion).toBe(out1.playerQuestion);
    expect(state.logs[0]?.coachingFeedback).toBe(out1.coachingFeedback);

    const missInput = {
      mode: 'card' as const,
      cardId: 'where_data',
      statementId: 'st_1',
      targetId: 't_ai',
    };
    const missOut = await cardHearingEngine.resolveTurn(
      state,
      missInput,
      MOCK_SCENARIO,
      CARDS_BY_ID
    );
    expect(missOut.playerQuestion).toBe(CARDS_BY_ID.where_data!.exampleUtterance);
    expect(missOut.coachingFeedback).toContain('AIで自動計算');
  });

  it('supports 2-stage chain unlock with AP refund and prevents infinite AP farming', async () => {
    let state = createInitialHearingState(
      MOCK_SCENARIO,
      MOCK_CARDS.map((c) => c.id)
    );

    const input1 = {
      mode: 'card' as const,
      cardId: 'where_data',
      statementId: 'st_1',
      targetId: 't_data',
    };
    const out1 = await cardHearingEngine.resolveTurn(
      state,
      input1,
      MOCK_SCENARIO,
      CARDS_BY_ID
    );
    expect(out1.panelUpdates).toEqual([
      { panelId: 'p_data_mine', previousState: 'locked', nextState: 'hinted' },
    ]);
    state = applyHearingOutcome(state, input1, out1, CARDS_BY_ID, MOCK_SCENARIO);

    const input2 = {
      mode: 'card' as const,
      cardId: 'data_quality',
      statementId: 'st_1',
      targetId: 't_data',
    };
    const out2 = await cardHearingEngine.resolveTurn(
      state,
      input2,
      MOCK_SCENARIO,
      CARDS_BY_ID
    );
    expect(out2.panelUpdates).toEqual([
      { panelId: 'p_data_mine', previousState: 'hinted', nextState: 'unlocked' },
    ]);
    expect(out2.comboTriggered?.apRefund).toBe(1);
    // 直前に hinted にした論点への深掘りなので「今が聞きどき」も成立（合計返却は apCost を超えない）
    expect(out2.hotWindowBonus).toBeDefined();
    expect(out2.apRefund).toBeLessThanOrEqual(out2.apCost);
    state = applyHearingOutcome(state, input2, out2, CARDS_BY_ID, MOCK_SCENARIO);
    expect(state.remainingAp).toBe(7);

    const out3 = await cardHearingEngine.resolveTurn(
      state,
      input1,
      MOCK_SCENARIO,
      CARDS_BY_ID
    );
    expect(out3.panelUpdates).toHaveLength(0);
    expect(out3.apRefund).toBe(0);
  });

  it('enforces high-risk evidence condition and handles mvp_scope global action', async () => {
    let state = createInitialHearingState(
      MOCK_SCENARIO,
      MOCK_CARDS.map((c) => c.id)
    );

    const riskInput = {
      mode: 'card' as const,
      cardId: 'need_ai',
      statementId: 'st_1',
      targetId: 't_ai',
    };
    const unsafeOut = await cardHearingEngine.resolveTurn(
      state,
      riskInput,
      MOCK_SCENARIO,
      CARDS_BY_ID
    );
    expect(unsafeOut.feedbackTag).toBe('landmine_hit');
    expect(unsafeOut.trustDelta).toBe(-25);

    state = {
      ...state,
      panelStates: {
        ...state.panelStates,
        p_root: 'unlocked',
        p_data_mine: 'unlocked',
        p_ai_mine: 'unlocked',
      },
    };
    const mvpOut = await cardHearingEngine.resolveTurn(
      state,
      { mode: 'card', cardId: 'mvp_scope' },
      MOCK_SCENARIO,
      CARDS_BY_ID
    );
    expect(mvpOut.panelUpdates).toEqual([
      {
        panelId: 'p_breakthrough',
        previousState: 'locked',
        nextState: 'unlocked',
      },
    ]);
  });
});

describe('interrogation fatigue (card_concrete)', () => {
  const CONCRETE_CARD: SkillCard = {
    ...MOCK_COMMON_CARDS[0]!,
    id: 'card_concrete',
    name: '具体的には？（数値・頻度）',
    shortName: '具体的には？',
  };
  const cards: Record<string, SkillCard> = {
    ...CARDS_BY_ID,
    card_concrete: CONCRETE_CARD,
  };
  const concreteInput = {
    mode: 'card' as const,
    cardId: 'card_concrete',
    statementId: 'st_1',
    targetId: 't_root',
  };

  it('resets lastPlayedCardId after an interrupt so card_concrete is not penalized', async () => {
    let state = createInitialHearingState(MOCK_SCENARIO, Object.keys(cards));
    const out1 = await cardHearingEngine.resolveTurn(state, concreteInput, MOCK_SCENARIO, cards);
    state = applyHearingOutcome(state, concreteInput, out1, cards, MOCK_SCENARIO);
    expect(state.lastPlayedCardId).toBe('card_concrete');

    const resolved = resolveInterruptChoice(
      {
        ...state,
        pendingInterrupt: {
          id: 'ev',
          triggerAfterTurn: 1,
          speakerId: 'yamada',
          title: 't',
          promptDialogue: 'p',
          choices: [
            {
              id: 'c1',
              label: 'l',
              utterance: 'u',
              grade: 'best',
              replyDialogue: 'r',
              replyExpression: 'impressed',
              trustDelta: 0,
              apDelta: 0,
              coachingFeedback: 'c',
            },
          ],
        },
      },
      MOCK_SCENARIO,
      'c1'
    );
    expect(resolved.lastPlayedCardId).toBeNull();
    const out2 = await cardHearingEngine.resolveTurn(resolved, concreteInput, MOCK_SCENARIO, cards);
    expect(out2.coachingFeedback).not.toContain('尋問疲れ');
  });

  it('applies -8 trust and coaching when card_concrete is used two turns in a row', async () => {
    let state = createInitialHearingState(MOCK_SCENARIO, Object.keys(cards));
    const out1 = await cardHearingEngine.resolveTurn(state, concreteInput, MOCK_SCENARIO, cards);
    expect(out1.coachingFeedback).not.toContain('尋問疲れ');
    state = applyHearingOutcome(state, concreteInput, out1, cards, MOCK_SCENARIO);

    const out2 = await cardHearingEngine.resolveTurn(state, concreteInput, MOCK_SCENARIO, cards);
    expect(out2.coachingFeedback).toContain('同じ質問の繰り返し');
    expect(out2.cutInText).toContain('尋問疲れ');
    expect(out2.clientReply.dialogue).toContain('詰められている気分');
    expect(out2.trustDelta).toBe(
      (await cardHearingEngine.resolveTurn(
        { ...state, lastPlayedCardId: null },
        concreteInput,
        MOCK_SCENARIO,
        cards
      )).trustDelta - 8
    );
  });

  it('尋問疲れの表記は、信頼が上限に張り付いて実際の増減が-8でないとき差し引きを書き添える（表示と数値を食い違わせない）', async () => {
    let state = createInitialHearingState(MOCK_SCENARIO, Object.keys(cards));
    const out1 = await cardHearingEngine.resolveTurn(state, concreteInput, MOCK_SCENARIO, cards);
    state = applyHearingOutcome(state, concreteInput, out1, cards, MOCK_SCENARIO);
    const full = { ...state, trust: state.maxTrust };
    const out2 = await cardHearingEngine.resolveTurn(full, concreteInput, MOCK_SCENARIO, cards);
    const net = Math.max(0, Math.min(full.maxTrust, full.trust + out2.trustDelta)) - full.trust;
    expect(net).not.toBe(-8);
    expect(out2.cutInText).toContain('尋問疲れ');
    expect(out2.cutInText).not.toContain('（信頼-8）');
    expect(out2.cutInText).toContain(`差し引き${net > 0 ? `+${net}` : net < 0 ? `${net}` : '±0'}`);
    expect(out2.coachingFeedback).not.toContain('信頼が下がります（信頼-8）');
    expect(out2.coachingFeedback).toContain('この減点は信頼-8');

    // 実際に-8 動くときは従来の表記のまま
    const mid = { ...state, trust: 50 };
    const plain = await cardHearingEngine.resolveTurn(mid, concreteInput, MOCK_SCENARIO, cards);
    const withoutPenalty = (
      await cardHearingEngine.resolveTurn({ ...mid, lastPlayedCardId: null }, concreteInput, MOCK_SCENARIO, cards)
    ).trustDelta;
    expect(plain.trustDelta).toBe(withoutPenalty - 8);
    if (withoutPenalty === 0) {
      expect(plain.cutInText).toContain('尋問疲れ…（信頼-8）');
      expect(plain.coachingFeedback).toContain('信頼が下がります（信頼-8）');
    } else {
      expect(plain.cutInText).toContain('差し引き');
    }
  });

  it('does not apply the penalty when another card is played in between', async () => {
    let state = createInitialHearingState(MOCK_SCENARIO, Object.keys(cards));
    const out1 = await cardHearingEngine.resolveTurn(state, concreteInput, MOCK_SCENARIO, cards);
    state = applyHearingOutcome(state, concreteInput, out1, cards, MOCK_SCENARIO);

    const otherInput = {
      mode: 'card' as const,
      cardId: 'where_data',
      statementId: 'st_1',
      targetId: 't_ai',
    };
    const outOther = await cardHearingEngine.resolveTurn(state, otherInput, MOCK_SCENARIO, cards);
    state = applyHearingOutcome(state, otherInput, outOther, cards, MOCK_SCENARIO);

    const out3 = await cardHearingEngine.resolveTurn(state, concreteInput, MOCK_SCENARIO, cards);
    expect(out3.coachingFeedback).not.toContain('尋問疲れ');
    expect(out3.cutInText ?? '').not.toContain('尋問疲れ');
  });
});

describe('proposal draft evaluator & evaluateObjection', () => {
  it('checks option unlock requirements strictly and normalizes additive chapter scores', () => {
    const allUnlocked = {
      p_root: 'unlocked' as const,
      p_data_mine: 'unlocked' as const,
      p_ai_mine: 'unlocked' as const,
      p_breakthrough: 'unlocked' as const,
    };

    const bestOpt = MOCK_SCENARIO.proposalChapters[0]!.options[2]!;
    expect(
      isProposalOptionUnlocked(bestOpt, {
        p_root: 'unlocked',
        p_ai_mine: 'hinted',
      })
    ).toBe(false);
    expect(isProposalOptionUnlocked(bestOpt, allUnlocked)).toBe(true);

    const evalBest = evaluateProposal(
      MOCK_SCENARIO,
      { approach: 'opt_app_best', scope: 'opt_scp_best' },
      allUnlocked
    );
    expect(evalBest.triggeredSynergies).toHaveLength(1);
    expect(evalBest.totalProposalScore).toBe(100);
    expect(evalBest.riskyCount).toBe(0);

    const evalLockedGuard = evaluateProposal(
      MOCK_SCENARIO,
      { approach: 'opt_app_best', scope: 'opt_scp_risky' },
      {
        p_root: 'unlocked',
        p_data_mine: 'locked',
        p_ai_mine: 'locked',
        p_breakthrough: 'locked',
      }
    );
    // 未発掘でも選択可能：強制 unselected にはならず、根拠なしとして40%に抑えられシナジーも不発
    expect(evalLockedGuard.unselectedCount).toBe(0);
    expect(evalLockedGuard.riskyCount).toBe(1);
    expect(evalLockedGuard.triggeredSynergies).toHaveLength(0);
    const guardApproach = evalLockedGuard.slotResults[0]!;
    expect(guardApproach.grade).toBe('best');
    expect(guardApproach.hasEvidenceBacking).toBe(false);
    expect(guardApproach.score).toBeCloseTo(bestOpt.score * 0.4);
    expect(guardApproach.feedback).toContain('裏付けを取れていない空論状態');

    const backedApproach = evalBest.slotResults[0]!;
    expect(backedApproach.hasEvidenceBacking).toBe(true);
    expect(backedApproach.score).toBe(bestOpt.score);
    expect(evalLockedGuard.totalProposalScore).toBeLessThan(
      evalBest.totalProposalScore
    );
  });

  it('evaluates 1-evidence and 2-evidence objections', () => {
    const obj1 = MOCK_SCENARIO.objections[0]!;
    const obj2 = MOCK_SCENARIO.objections[1]!;

    expect(evaluateObjection(obj1, ['p_ai_mine']).outcome).toBe('perfect');
    expect(evaluateObjection(obj1, ['p_root']).outcome).toBe('failed');
    expect(evaluateObjection(obj1, ['p_ai_mine']).coachingFeedback.length).toBeGreaterThan(0);
    expect(evaluateObjection(obj1, ['p_root']).coachingFeedback.length).toBeGreaterThan(0);
    expect(evaluateObjection(obj2, ['p_root', 'p_data_mine']).outcome).toBe(
      'perfect'
    );
    expect(evaluateObjection(obj2, ['p_root', 'p_ai_mine']).outcome).toBe(
      'partial'
    );
  });
});

describe('progression & final evaluation', () => {
  const baseProgress: PlayerProgress = {
    schemaVersion: PROGRESS_SCHEMA_VERSION,
    level: 1,
    exp: 0,
    deckCapacity: 6,
    unlockedCardIds: ['probe_detail', 'where_data', 'card_summarize', 'need_ai'],
    deckCardIds: ['probe_detail', 'where_data', 'card_summarize', 'need_ai'],
    stageDecks: {
      mock_case: ['probe_detail', 'where_data', 'card_summarize', 'need_ai'],
    },
    stageRecords: {},
    settings: { muted: false, textSpeed: 'normal' },
  };

  it('awards S rank and levels up as title-only growth (ADR-0016: no card unlock / deck capacity growth)', () => {
    expect(getLevelInfo(0, MOCK_LEVEL_RULES).level).toBe(1);
    expect(getLevelInfo(80, MOCK_LEVEL_RULES).level).toBe(2);
    expect(getLevelInfo(550, MOCK_LEVEL_RULES).level).toBe(5);

    const hearing = {
      ...createInitialHearingState(MOCK_SCENARIO, baseProgress.deckCardIds),
      trust: 90,
      panelStates: {
        p_root: 'unlocked' as const,
        p_data_mine: 'unlocked' as const,
        p_ai_mine: 'unlocked' as const,
        p_breakthrough: 'unlocked' as const,
      },
    };
    const proposalEval = evaluateProposal(
      MOCK_SCENARIO,
      { approach: 'opt_app_best', scope: 'opt_scp_best' },
      hearing.panelStates
    );
    const objResults = [
      evaluateObjection(MOCK_SCENARIO.objections[0]!, ['p_ai_mine']),
      evaluateObjection(MOCK_SCENARIO.objections[1]!, ['p_root', 'p_data_mine']),
    ];

    const res = evaluateFinalResult({
      scenario: MOCK_SCENARIO,
      hearing,
      proposalEvaluation: proposalEval,
      objectionResults: objResults,
      progress: baseProgress,
      allCards: MOCK_CARDS,
      levelRules: MOCK_LEVEL_RULES,
    });

    expect(res.rank).toBe('S');
    expect(res.newLevel).toBe(2);
    expect(res.newlyUnlockedCardIds).toEqual([]);
    expect(res.newDeckCapacity).toBe(res.previousDeckCapacity);
  });

  it('triggers in_proposal burnout if risky proposal chosen despite unlocked landmine', () => {
    const hearing = {
      ...createInitialHearingState(MOCK_SCENARIO, baseProgress.deckCardIds),
      trust: 90,
      panelStates: {
        p_root: 'unlocked' as const,
        p_data_mine: 'unlocked' as const,
        p_ai_mine: 'unlocked' as const,
        p_breakthrough: 'unlocked' as const,
      },
    };
    const proposalEval = evaluateProposal(
      MOCK_SCENARIO,
      { approach: 'opt_app_risky', scope: 'opt_scp_best' },
      hearing.panelStates
    );
    const res = evaluateFinalResult({
      scenario: MOCK_SCENARIO,
      hearing,
      proposalEvaluation: proposalEval,
      objectionResults: [
        evaluateObjection(MOCK_SCENARIO.objections[0]!, ['p_ai_mine']),
      ],
      progress: baseProgress,
      allCards: MOCK_CARDS,
      levelRules: MOCK_LEVEL_RULES,
    });
    expect(res.triggeredBurnouts.map((b) => b.id)).toContain(
      'burn_ai_in_proposal'
    );
    expect(res.rank).not.toBe('S');
  });

  describe('Sランク厳格化（根拠未発掘・反論の取りこぼしではSにならない）', () => {
    const allUnlocked = {
      p_root: 'unlocked' as const,
      p_data_mine: 'unlocked' as const,
      p_ai_mine: 'unlocked' as const,
      p_breakthrough: 'unlocked' as const,
    };
    const perfectObjections = () => [
      evaluateObjection(MOCK_SCENARIO.objections[0]!, ['p_ai_mine']),
      evaluateObjection(MOCK_SCENARIO.objections[1]!, ['p_root', 'p_data_mine']),
    ];
    const run = (
      panelStates: Record<string, 'locked' | 'hinted' | 'unlocked'>,
      objectionResults: ReturnType<typeof perfectObjections>
    ) => {
      const hearing = {
        ...createInitialHearingState(MOCK_SCENARIO, baseProgress.deckCardIds),
        trust: 100,
        panelStates,
      };
      const proposalEvaluation = evaluateProposal(
        MOCK_SCENARIO,
        { approach: 'opt_app_best', scope: 'opt_scp_best' },
        hearing.panelStates
      );
      const result = evaluateFinalResult({
        scenario: MOCK_SCENARIO,
        hearing,
        proposalEvaluation,
        objectionResults,
        progress: baseProgress,
        allCards: MOCK_CARDS,
        levelRules: MOCK_LEVEL_RULES,
      });
      return { result, proposalEvaluation };
    };

    it('全条件（地雷100%・全提案に根拠・反論全問perfect）を満たすとSランク', () => {
      const { result, proposalEvaluation } = run(allUnlocked, perfectObjections());
      expect(result.totalScore).toBeGreaterThanOrEqual(90);
      expect(result.rank).toBe('S');
      expect(
        getSRankBlockers({
          totalScore: result.totalScore,
          triggeredBurnoutCount: result.triggeredBurnouts.length,
          missedLandmineCount: result.missedLandmineIds.length,
          proposalEvaluation,
          objectionResults: result.objectionResults,
        })
      ).toEqual([]);
    });

    it('根拠未発掘の提案（勘で当てた best 案）が含まれると、高得点でもSランクにならない', () => {
      // 提案の根拠パネル（p_root）だけ未発掘。地雷は全発掘・反論は全問perfect
      const { result, proposalEvaluation } = run(
        { ...allUnlocked, p_root: 'locked' },
        perfectObjections()
      );
      // 空論ペナルティ（UNBACKED_SCORE_RATE）で S 閾値(90)は割るが、A 閾値(72)は維持する
      expect(result.totalScore).toBeGreaterThanOrEqual(72);
      expect(
        proposalEvaluation.slotResults.some((r) => r.hasEvidenceBacking === false)
      ).toBe(true);
      expect(result.rank).not.toBe('S');
      expect(result.rank).toBe('A');
    });

    it('反論が1問でも partial だとSランクにならない（最高A）', () => {
      const objs = [
        evaluateObjection(MOCK_SCENARIO.objections[0]!, ['p_ai_mine']),
        evaluateObjection(MOCK_SCENARIO.objections[1]!, ['p_root', 'p_ai_mine']),
      ];
      expect(objs[1]!.outcome).toBe('partial');
      const { result } = run(allUnlocked, objs);
      expect(result.rank).not.toBe('S');
      expect(['A', 'B']).toContain(result.rank);
    });

    it('反論で failed が1問でもあるとSランクにならず、最高でもB止まり', () => {
      const objs = [
        evaluateObjection(MOCK_SCENARIO.objections[0]!, ['p_root']),
        evaluateObjection(MOCK_SCENARIO.objections[1]!, ['p_root', 'p_data_mine']),
      ];
      expect(objs[0]!.outcome).toBe('failed');
      const { result } = run(allUnlocked, objs);
      expect(result.rank).not.toBe('S');
      expect(result.rank).not.toBe('A');
    });

    it('重要地雷を見落とすとSランクにならず、未達理由に地雷が含まれる', () => {
      const { result, proposalEvaluation } = run(
        { ...allUnlocked, p_ai_mine: 'locked' },
        perfectObjections()
      );
      expect(result.missedLandmineIds.length).toBeGreaterThan(0);
      expect(result.rank).not.toBe('S');
      const blockers = getSRankBlockers({
        totalScore: result.totalScore,
        triggeredBurnoutCount: result.triggeredBurnouts.length,
        missedLandmineCount: result.missedLandmineIds.length,
        proposalEvaluation,
        objectionResults: result.objectionResults,
      });
      expect(blockers.some((b) => b.includes('地雷'))).toBe(true);
    });
  });
});

const ALL_MOCK_IDS = MOCK_CARDS.map((c) => c.id);

async function playCard(
  state: HearingSessionState,
  scenario: CaseScenario,
  input: HearingInput,
  cardsById: Record<string, SkillCard> = CARDS_BY_ID
) {
  const outcome = await cardHearingEngine.resolveTurn(
    state,
    input,
    scenario,
    cardsById
  );
  const next = applyHearingOutcome(state, input, outcome, cardsById, scenario);
  return { outcome, next };
}

const INSPIRE_CASE_CARDS: SkillCard[] = MOCK_CASE_CARDS.map((c) => {
  if (c.id === 'data_quality') {
    return {
      ...c,
      inspireWhen: { anyPanelIds: ['p_data_mine'], hintLabel: '共有フォルダの話題からひらめいた！' },
    };
  }
  if (c.id === 'field_voice') {
    return { ...c, inspireWhen: { minTrust: 60, hintLabel: '信頼が高まってひらめいた！' } };
  }
  if (c.id === 'mvp_scope') {
    return { ...c, inspireWhen: { anyStatementIds: ['st_2'], hintLabel: '本音の話題からひらめいた！' } };
  }
  return c;
});
const INSPIRE_SCENARIO: CaseScenario = { ...MOCK_SCENARIO, caseCards: INSPIRE_CASE_CARDS };
const INSPIRE_CARDS_BY_ID: Record<string, SkillCard> = Object.fromEntries(
  [...MOCK_COMMON_CARDS, ...INSPIRE_CASE_CARDS].map((c) => [c.id, c])
);

describe('手札常時オープン＋💡ひらめき派生', () => {
  const start = () => createInitialHearingState(INSPIRE_SCENARIO, ALL_MOCK_IDS);
  const play = (state: HearingSessionState, input: HearingInput) =>
    playCard(state, INSPIRE_SCENARIO, input, INSPIRE_CARDS_BY_ID);

  it('inspireWhen 未設定のカードは開始時から手札、設定ありは待機（reserveCardIds）', () => {
    const state = start();
    expect(state.handCardIds).toEqual(['probe_detail', 'card_summarize', 'where_data', 'need_ai']);
    expect(state.reserveCardIds).toEqual(['data_quality', 'field_voice', 'mvp_scope']);
    expect([...state.handCardIds, ...state.reserveCardIds].sort()).toEqual([...ALL_MOCK_IDS].sort());
  });

  it('inspireWhen がなければ全カードが手札（旧挙動と同じ）', () => {
    const state = createInitialHearingState(MOCK_SCENARIO, ALL_MOCK_IDS);
    expect(state.handCardIds).toEqual(ALL_MOCK_IDS);
    expect(state.reserveCardIds).toEqual([]);
  });

  it('パネルが hinted になった瞬間にひらめき、outcome に記録され手札へ移る', async () => {
    const { outcome, next } = await play(start(), {
      mode: 'card',
      cardId: 'where_data',
      statementId: 'st_1',
      targetId: 't_data',
    });
    expect(next.panelStates.p_data_mine).toBe('hinted');
    expect(outcome.inspiredCardIds).toEqual(['data_quality']);
    expect(next.handCardIds).toContain('data_quality');
    expect(next.reserveCardIds).not.toContain('data_quality');
    expect(next.reserveCardIds).toEqual(['field_voice', 'mvp_scope']);
    expect(next.logs.at(-1)?.inspiredCardIds).toEqual(['data_quality']);
  });

  it('追加証言が出現した瞬間にひらめく', async () => {
    const { outcome, next } = await play(start(), {
      mode: 'card',
      cardId: 'probe_detail',
      statementId: 'st_1',
      targetId: 't_root',
    });
    expect(outcome.newStatementIds).toContain('st_2');
    expect(outcome.inspiredCardIds).toEqual(['mvp_scope']);
    expect(next.handCardIds).toContain('mvp_scope');
    // 信頼 50→55 では minTrust 60 未満なので field_voice はまだ待機
    expect(next.reserveCardIds).toContain('field_voice');
  });

  it('信頼が minTrust に達した瞬間にひらめく', async () => {
    const { outcome, next } = await play(
      { ...start(), trust: 58 },
      { mode: 'card', cardId: 'probe_detail', statementId: 'st_1', targetId: 't_root' }
    );
    expect(next.trust).toBe(63);
    expect(outcome.inspiredCardIds).toContain('field_voice');
    expect(next.handCardIds).toContain('field_voice');
  });

  it('条件未達のターンではひらめかず、すでにひらめいたカードは二重に追加されない', async () => {
    const miss = await play(start(), { mode: 'card', cardId: 'card_summarize' });
    expect(miss.outcome.inspiredCardIds).toEqual([]);
    expect(miss.next.handCardIds).toEqual(start().handCardIds);

    const first = await play(start(), {
      mode: 'card',
      cardId: 'where_data',
      statementId: 'st_1',
      targetId: 't_data',
    });
    const second = await play(first.next, {
      mode: 'card',
      cardId: 'where_data',
      statementId: 'st_1',
      targetId: 't_data',
    });
    expect(second.outcome.inspiredCardIds).toEqual([]);
    expect(second.next.handCardIds.filter((id) => id === 'data_quality')).toHaveLength(1);
  });

  it('使ったカードも手札に残り続ける（手札常時オープン）', async () => {
    const { next } = await play(start(), {
      mode: 'card',
      cardId: 'probe_detail',
      statementId: 'st_1',
      targetId: 't_root',
    });
    expect(next.handCardIds).toContain('probe_detail');
    expect(next.usedCardIds).toContain('probe_detail');
  });

  it('割り込み回答で信頼が minTrust に届いてもひらめく', () => {
    const base = { ...start(), trust: 55 };
    const withInterrupt: HearingSessionState = {
      ...base,
      pendingInterrupt: {
        id: 'ev',
        triggerAfterTurn: 1,
        speakerId: 'yamada',
        title: 't',
        promptDialogue: 'p',
        choices: [
          {
            id: 'c_best',
            label: 'l',
            utterance: 'u',
            grade: 'best',
            replyDialogue: 'r',
            replyExpression: 'impressed',
            trustDelta: 8,
            apDelta: 0,
            coachingFeedback: 'c',
          },
        ],
      },
    };
    const next = resolveInterruptChoice(withInterrupt, INSPIRE_SCENARIO, 'c_best');
    expect(next.handCardIds).toContain('field_voice');
    expect(next.reserveCardIds).not.toContain('field_voice');
    expect(next.lastInterruptResult?.inspiredCardIds).toEqual(['field_voice']);
  });
});

describe('勝負どころの聞き方3択（QuestionChoice）', () => {
  const start = () => createInitialHearingState(MOCK_SCENARIO, ALL_MOCK_IDS);
  const input = (questionChoiceId?: string): HearingInput => ({
    mode: 'card',
    cardId: 'probe_detail',
    statementId: 'st_1',
    targetId: 't_root',
    questionChoiceId,
  });

  it('getQuestionChoices は定義済みなら3択、未定義なら null', () => {
    expect(getQuestionChoices(MOCK_SCENARIO, 'st_1', 't_root', 'probe_detail')).toHaveLength(3);
    expect(getQuestionChoices(MOCK_SCENARIO, 'st_1', 't_data', 'where_data')).toBeNull();
    expect(getQuestionChoices(MOCK_SCENARIO, 'nope', 't_root', 'probe_detail')).toBeNull();
  });

  it('表示順シャッフルは決定論的で、要素を過不足なく並べ替える', () => {
    const choices = getQuestionChoices(MOCK_SCENARIO, 'st_1', 't_root', 'probe_detail')!;
    const a = shuffleQuestionChoicesForDisplay(choices, 'st_1:t_root:probe_detail');
    const b = shuffleQuestionChoicesForDisplay(choices, 'st_1:t_root:probe_detail');
    expect(a.map((c) => c.id)).toEqual(b.map((c) => c.id));
    expect(a.map((c) => c.id).sort()).toEqual(choices.map((c) => c.id).sort());
  });

  it('best: 元の成功反応＋プロ聞き方ボーナス(+2)・選んだ聞き方が playerQuestion・専用コーチング', async () => {
    const plain = await playCard(start(), MOCK_SCENARIO, input());
    const best = await playCard(start(), MOCK_SCENARIO, input('qc_root_best'));
    expect(best.outcome.questionChoiceGrade).toBe('best');
    expect(best.outcome.playerQuestion).toBe('先週1週間で、見積作業のどの工程に何時間かかったか教えてください。');
    expect(best.outcome.clientReply.dialogue).toBe(plain.outcome.clientReply.dialogue);
    expect(best.outcome.trustDelta).toBe(plain.outcome.trustDelta + 2);
    expect(best.next.panelStates.p_root).toBe('unlocked');
    expect(best.outcome.newStatementIds).toEqual(plain.outcome.newStatementIds);
    expect(best.outcome.coachingFeedback).toContain('定量質問');
  });

  it('ok: hinted 止まり・返答/表情/信頼を上書き・追加証言なし・partial', async () => {
    const ok = await playCard(start(), MOCK_SCENARIO, input('qc_root_ok'));
    expect(ok.outcome.questionChoiceGrade).toBe('ok');
    expect(ok.outcome.clientReply.dialogue).toBe('いろいろありますが、全体的に手間ですね。');
    expect(ok.outcome.clientReply.expression).toBe('neutral');
    expect(ok.outcome.trustDelta).toBe(-2);
    expect(ok.next.panelStates.p_root).toBe('hinted');
    expect(ok.outcome.newStatementIds).toEqual([]);
    expect(ok.outcome.feedbackTag).toBe('partial');
    expect(ok.outcome.coachingFeedback).toContain('いろいろ');
  });

  it('bad: 解放なし・怒り/警戒・大きく信頼低下・miss', async () => {
    const bad = await playCard(start(), MOCK_SCENARIO, input('qc_root_bad'));
    expect(bad.outcome.questionChoiceGrade).toBe('bad');
    expect(bad.outcome.panelUpdates).toEqual([]);
    expect(bad.outcome.newStatementIds).toEqual([]);
    expect(bad.outcome.clientReply.expression).toBe('angry');
    expect(bad.outcome.trustDelta).toBe(-14);
    expect(bad.outcome.feedbackTag).toBe('miss');
    expect(bad.next.panelStates.p_root).toBe('locked');
    expect(bad.outcome.coachingFeedback).toContain('決めつけ');
  });

  it('best > ok > bad の順に信頼が下がり、未指定・不明IDは従来の反応のまま', async () => {
    const t = async (id?: string) => (await playCard(start(), MOCK_SCENARIO, input(id))).outcome;
    const [best, ok, bad] = [await t('qc_root_best'), await t('qc_root_ok'), await t('qc_root_bad')];
    expect(best.trustDelta).toBeGreaterThan(ok.trustDelta);
    expect(ok.trustDelta).toBeGreaterThan(bad.trustDelta);
    const none = await t();
    const unknown = await t('no_such_choice');
    expect(none.questionChoiceGrade).toBeUndefined();
    expect(unknown.questionChoiceGrade).toBeUndefined();
    expect(unknown.trustDelta).toBe(none.trustDelta);
  });

  it('聞き方3択でパネルが hinted → ok で止めた後も best の再挑戦で確定できる', async () => {
    const ok = await playCard(start(), MOCK_SCENARIO, input('qc_root_ok'));
    const retry = await playCard(ok.next, MOCK_SCENARIO, input('qc_root_best'));
    expect(retry.next.panelStates.p_root).toBe('unlocked');
  });
});

describe('△→言い直しリカバリー（RecoveryChoice）', () => {
  const start = () => createInitialHearingState(MOCK_SCENARIO, ALL_MOCK_IDS);
  const run = async (questionChoiceId: string, recoveryChoiceId?: string) =>
    playCard(start(), MOCK_SCENARIO, {
      mode: 'card',
      cardId: 'probe_detail',
      statementId: 'st_1',
      targetId: 't_root',
      questionChoiceId,
      recoveryChoiceId,
    });

  it('成功: パネル確定・信頼は一発◎より低くokよりは高い・APは追加消費なし', async () => {
    const best = await run('qc_root_best');
    const ok = await run('qc_root_ok');
    const rec = await run('qc_root_ok', 'rc_root_hit');
    expect(rec.outcome.recovery).toEqual({ choiceId: 'rc_root_hit', success: true });
    expect(rec.outcome.questionChoiceGrade).toBe('ok');
    expect(rec.next.panelStates.p_root).toBe('unlocked');
    expect(rec.outcome.trustDelta).toBe(1);
    expect(rec.outcome.trustDelta).toBeLessThan(best.outcome.trustDelta);
    expect(rec.outcome.trustDelta).toBeGreaterThan(ok.outcome.trustDelta);
    expect(rec.outcome.apCost).toBe(ok.outcome.apCost);
    expect(rec.next.remainingAp).toBe(ok.next.remainingAp);
    expect(rec.outcome.clientReply.dialogue).toContain('週8時間');
  });

  it('失敗: ok止まり（hinted・信頼マイナス）', async () => {
    const rec = await run('qc_root_ok', 'rc_root_miss');
    expect(rec.outcome.recovery).toEqual({ choiceId: 'rc_root_miss', success: false });
    expect(rec.next.panelStates.p_root).toBe('hinted');
    expect(rec.outcome.trustDelta).toBe(-3);
  });

  it('✕(bad)・◎(best)はリカバリー指定を無視する／不明IDは従来のokのまま', async () => {
    const bad = await run('qc_root_bad', 'rc_root_hit');
    expect(bad.outcome.recovery).toBeUndefined();
    expect(bad.outcome.trustDelta).toBe(-14);
    expect(bad.next.panelStates.p_root).toBe('locked');
    const best = await run('qc_root_best', 'rc_root_hit');
    expect(best.outcome.recovery).toBeUndefined();
    const unknown = await run('qc_root_ok', 'nope');
    expect(unknown.outcome.recovery).toBeUndefined();
    expect(unknown.outcome.trustDelta).toBe(-2);
  });

  it('recoveryChoices 未定義のokは resolveChoiceRecovery が null（後方互換）', () => {
    const choices = getQuestionChoices(MOCK_SCENARIO, 'st_1', 't_root', 'probe_detail')!;
    const base = { dialogue: 'x', expression: 'neutral', trustDelta: 5, revealTo: 'unlocked', feedbackTag: 'critical' } as const;
    const noRec = { ...choices.find((c) => c.id === 'qc_root_ok')!, recoveryChoices: undefined };
    expect(resolveChoiceRecovery(noRec, 'rc_root_hit', base, 's')).toBeNull();
    const bad = choices.find((c) => c.id === 'qc_root_bad')!;
    expect(resolveChoiceRecovery(bad, 'rc_root_hit', base, 's')).toBeNull();
  });
});

describe('二重カギカッコ防止', () => {
  it('normalizeDialogueBody / wrapDialogueQuote は二重に囲まない', () => {
    expect(wrapDialogueQuote('具体的に教えてください')).toBe('「具体的に教えてください」');
    expect(wrapDialogueQuote('「具体的に教えてください」')).toBe('「具体的に教えてください」');
    expect(wrapDialogueQuote('「大変」とのことですが、詳しく教えてください')).toBe(
      '「『大変』とのことですが、詳しく教えてください」'
    );
    expect(normalizeDialogueBody('『大変』とのことですが')).toBe('『大変』とのことですが');
  });

  it('エンジンが生成する playerQuestion は「で始まらない', async () => {
    const state = createInitialHearingState(MOCK_SCENARIO, ALL_MOCK_IDS);
    // 専用反応のない（フォールバック生成の）パターンを一通り踏む
    const inputs: HearingInput[] = [
      { mode: 'card', cardId: 'card_summarize', statementId: 'st_1', targetId: 't_root' },
      { mode: 'card', cardId: 'need_ai', statementId: 'st_1', targetId: 't_data' },
      { mode: 'card', cardId: 'where_data', statementId: 'st_1', targetId: 't_root' },
      { mode: 'card', cardId: 'need_ai', statementId: 'st_1', targetId: 't_ai' },
      { mode: 'card', cardId: 'card_summarize' },
    ];
    for (const input of inputs) {
      const { outcome } = await playCard(state, MOCK_SCENARIO, input);
      expect(outcome.playerQuestion.startsWith('「')).toBe(false);
    }
  });
});

describe('🔥 今が聞きどき！（案C）', () => {
  const setup = async () => {
    const state = createInitialHearingState(MOCK_SCENARIO, ALL_MOCK_IDS);
    const first = await playCard(state, MOCK_SCENARIO, {
      mode: 'card',
      cardId: 'where_data',
      statementId: 'st_1',
      targetId: 't_data',
    });
    return { state, first };
  };

  it('新しく hinted になったパネルのターゲットが次ターン限定で点灯する', async () => {
    const { first } = await setup();
    expect(first.next.panelStates.p_data_mine).toBe('hinted');
    expect(first.next.hotTargetIds).toContain('t_data');
  });

  it('点灯中のターゲットに有効チェインを決めると +5信頼・AP返却（apRefund<=apCost）', async () => {
    const { first } = await setup();
    const hot = await playCard(first.next, MOCK_SCENARIO, {
      mode: 'card',
      cardId: 'data_quality',
      statementId: 'st_1',
      targetId: 't_data',
    });
    expect(hot.outcome.hotWindowBonus).toBeDefined();
    expect(hot.outcome.hotWindowBonus?.bonusTrust).toBe(5);
    expect(hot.outcome.hotWindowBonus?.label).toContain('絶好のタイミング');
    expect(hot.outcome.apRefund).toBeLessThanOrEqual(hot.outcome.apCost);
    expect(hot.outcome.coachingFeedback).toContain('聞きどき');

    // 点灯なし（クールダウン後）の同一手との差分が +5 になる
    const cold = await playCard(
      { ...first.next, hotTargetIds: [] },
      MOCK_SCENARIO,
      { mode: 'card', cardId: 'data_quality', statementId: 'st_1', targetId: 't_data' }
    );
    expect(cold.outcome.hotWindowBonus).toBeUndefined();
    expect(hot.outcome.trustDelta - cold.outcome.trustDelta).toBe(5);
  });

  it('点灯は1ターンで失効し、ミス手では発火しない', async () => {
    const { first } = await setup();
    const miss = await playCard(first.next, MOCK_SCENARIO, {
      mode: 'card',
      cardId: 'probe_detail',
      statementId: 'st_1',
      targetId: 't_data',
    });
    expect(miss.outcome.hotWindowBonus).toBeUndefined();
    expect(miss.next.hotTargetIds).not.toContain('t_data');
  });

  it('新着証言の解放で hotStatementIds が点灯し、次ターンには消える', async () => {
    const state = createInitialHearingState(MOCK_SCENARIO, ALL_MOCK_IDS);
    const first = await playCard(state, MOCK_SCENARIO, {
      mode: 'card',
      cardId: 'probe_detail',
      statementId: 'st_1',
      targetId: 't_root',
    });
    expect(first.next.hotStatementIds).toEqual(['st_2']);
    const second = await playCard(first.next, MOCK_SCENARIO, {
      mode: 'card',
      cardId: 'where_data',
      statementId: 'st_1',
      targetId: 't_data',
    });
    expect(second.next.hotStatementIds).toEqual([]);
  });
});

describe('突発ムチャぶり割り込み（案B）', () => {
  const event: InterruptEvent = {
    id: 'mock_interrupt',
    triggerAfterTurn: 1,
    speakerId: 'yamada',
    title: '突発ムチャぶり：今日中に見積を！',
    promptDialogue: '今日中に概算を出してもらえますか？',
    choices: [
      {
        id: 'ch_bad',
        label: 'その場で概算を出す',
        utterance: 'およそ300万円です。',
        grade: 'bad',
        replyDialogue: 'では300万円で社内に伝えます。',
        replyExpression: 'sweating',
        trustDelta: -12,
        apDelta: -1,
        coachingFeedback: '前提なしの金額は一人歩きします。',
      },
      {
        id: 'ch_best',
        label: '前提つきの目安と確定日を伝える',
        utterance: 'レンジでお出しし、確定は後日にします。',
        grade: 'best',
        replyDialogue: 'それなら説明しやすいです。',
        replyExpression: 'impressed',
        trustDelta: 8,
        apDelta: 1,
        coachingFeedback: '相手のゴールを支える切り返しです。',
      },
      {
        id: 'ch_ok',
        label: '後日にしてほしいと伝える',
        utterance: '今日は難しいので後日で。',
        grade: 'ok',
        replyDialogue: '仕方ないですね。',
        replyExpression: 'guarded',
        trustDelta: 1,
        apDelta: 0,
        coachingFeedback: '期日を添えるとなお良いです。',
      },
    ],
  };
  const scenario: CaseScenario = { ...MOCK_SCENARIO, interruptEvent: event };

  it('規定ターン完了後に1回だけ発火し、解決まで他のカードは使えない', async () => {
    const state = createInitialHearingState(scenario, ALL_MOCK_IDS);
    const { next } = await playCard(state, scenario, {
      mode: 'card',
      cardId: 'where_data',
      statementId: 'st_1',
      targetId: 't_data',
    });
    expect(next.pendingInterrupt?.id).toBe('mock_interrupt');
    expect(next.interruptResolved).toBe(false);
    expect(
      cardHearingEngine.canPlayCard?.(next, CARDS_BY_ID.probe_detail!, scenario).playable
    ).toBe(false);

    const best = resolveInterruptChoice(next, scenario, 'ch_best');
    expect(best.pendingInterrupt).toBeNull();
    expect(best.interruptResolved).toBe(true);
    expect(best.trust).toBe(Math.min(best.maxTrust, next.trust + 8));
    expect(best.remainingAp).toBe(Math.min(best.maxAp, next.remainingAp + 1));
    expect(best.lastInterruptResult).toMatchObject({
      grade: 'best',
      choiceLabel: '前提つきの目安と確定日を伝える',
      trustDelta: 8,
      apDelta: 1,
    });

    // 解決後は再発火しない
    const again = await playCard(best, scenario, {
      mode: 'card',
      cardId: 'probe_detail',
      statementId: 'st_1',
      targetId: 't_root',
    });
    expect(again.next.pendingInterrupt).toBeNull();
  });

  it('bad 回答は信頼・APを下げ、信頼0まで落ちうる。不明な選択肢IDは無視', async () => {
    const state = createInitialHearingState(scenario, ALL_MOCK_IDS);
    const pending = { ...state, pendingInterrupt: event, trust: 10, remainingAp: 5 };
    const bad = resolveInterruptChoice(pending, scenario, 'ch_bad');
    expect(bad.trust).toBe(0);
    expect(bad.remainingAp).toBe(4);
    expect(resolveInterruptChoice(pending, scenario, 'unknown')).toBe(pending);
  });

  it('表示順は決定論的にシャッフルされ、全選択肢が含まれる', () => {
    const a = getInterruptChoicesForDisplay(event);
    const b = getInterruptChoicesForDisplay(event);
    expect(a.map((c) => c.id)).toEqual(b.map((c) => c.id));
    expect([...a.map((c) => c.id)].sort()).toEqual(['ch_bad', 'ch_best', 'ch_ok']);
  });
});

describe('割り込みのランダム発生（planInterrupt）', () => {
  const own = MOCK_SCENARIO.interruptEvent;
  const scenario: CaseScenario = {
    ...MOCK_SCENARIO,
    maxAp: 8,
    interruptEvent: own ?? buildCommonInterrupts('yamada')[0],
  };

  it("既定('scenario')は案件固有イベントを規定ターンで返し、'none'は発生しない", () => {
    const plan = planInterrupt(scenario, 1, 'scenario');
    expect(plan?.event.id).toBe(scenario.interruptEvent?.id);
    expect(plan?.triggerAfterTurn).toBe(scenario.interruptEvent?.triggerAfterTurn);
    expect(planInterrupt(scenario, 1, 'none')).toBeNull();
  });

  it('randomは同一シードで再現可能、発生率は約60%、発火ターンは2〜4', () => {
    expect(planInterrupt(scenario, 42, 'random')).toEqual(
      planInterrupt(scenario, 42, 'random')
    );
    let occurred = 0;
    const N = 500;
    const ids = new Set<string>();
    for (let seed = 1; seed <= N; seed += 1) {
      const plan = planInterrupt(scenario, seed, 'random');
      if (!plan) continue;
      occurred += 1;
      ids.add(plan.event.id);
      expect(plan.triggerAfterTurn).toBeGreaterThanOrEqual(2);
      expect(plan.triggerAfterTurn).toBeLessThanOrEqual(4);
    }
    expect(occurred / N).toBeGreaterThan(0.5);
    expect(occurred / N).toBeLessThan(0.7);
    expect(ids.size).toBeGreaterThanOrEqual(3);
  });

  it('汎用イベントは3パターン・3択（best/ok/bad）・コーチング完備', () => {
    const pool = buildCommonInterrupts('yamada');
    expect(pool).toHaveLength(3);
    for (const ev of pool) {
      expect(ev.speakerId).toBe('yamada');
      expect(ev.choices.map((c) => c.grade).sort()).toEqual(['bad', 'best', 'ok']);
      for (const c of ev.choices) expect(c.coachingFeedback.length).toBeGreaterThan(0);
    }
  });
});

describe('E2/E3: 根拠不足ハイリスクの反応優先順（unsafeReactions → badCardIds個別反応 → 汎用unsafe）', () => {
  const cloneWithTarget = (
    patch: (t: NonNullable<CaseScenario['statements'][number]['targets'][number]>) => void
  ): CaseScenario => {
    const sc: CaseScenario = JSON.parse(JSON.stringify(MOCK_SCENARIO));
    const target = sc.statements[0]!.targets.find((t) => t.id === 't_ai')!;
    patch(target);
    return sc;
  };
  const run = async (sc: CaseScenario) => {
    const state = createInitialHearingState(sc, MOCK_CARDS.map((c) => c.id));
    return cardHearingEngine.resolveTurn(
      state,
      { mode: 'card', cardId: 'need_ai', statementId: 'st_1', targetId: 't_ai' },
      sc,
      Object.fromEntries(MOCK_CARDS.map((c) => [c.id, c]))
    );
  };

  it('明示 unsafeReactions が最優先される', async () => {
    const out = await run(MOCK_SCENARIO);
    expect(out.trustDelta).toBe(-25);
  });

  it('unsafeReactions が無く badCardIds の個別反応があればそれが届く（到達不能にならない）', async () => {
    const sc = cloneWithTarget((t) => {
      delete t.unsafeReactions;
      t.badCardIds = ['need_ai'];
      t.reactions.need_ai = {
        dialogue: '現場の気持ちも聞かずに否定ですか？',
        expression: 'angry',
        trustDelta: -15,
        feedbackTag: 'miss',
      };
    });
    const out = await run(sc);
    expect(out.trustDelta).toBe(-15);
    expect(out.clientReply.dialogue).toContain('現場の気持ち');
  });

  it('汎用 unsafe は返答と矛盾しない質問文と、確認すべきパネルを示すコーチングを返す', async () => {
    const sc = cloneWithTarget((t) => {
      delete t.unsafeReactions;
    });
    const out = await run(sc);
    expect(out.trustDelta).toBe(-20);
    expect(out.playerQuestion).toContain('まだ裏付けは取れていない');
    expect(out.playerQuestion).not.toBe('固定ルール計算ならAIよりロジック実装の方が安全では？');
    expect(out.coachingFeedback).toContain('先に「');
  });
});

describe('objection mustIncludePanelIds / burnout onlyIfOptionIds', () => {
  it('mustIncludePanelIds を欠く組み合わせは perfect にならず partial になる', () => {
    const base = MOCK_SCENARIO.objections[1]!;
    const obj = { ...base, mustIncludePanelIds: ['p_data_mine'] };
    expect(evaluateObjection(obj, ['p_root', 'p_data_mine']).outcome).toBe('perfect');
    expect(evaluateObjection(obj, ['p_root', 'p_ai_mine']).outcome).toBe('partial');
  });

  it('onlyIfOptionIds 指定の炎上は、その提案を採用した時だけ発生する', () => {
    const sc: CaseScenario = {
      ...MOCK_SCENARIO,
      burnoutIfs: MOCK_SCENARIO.burnoutIfs.map((b) =>
        b.id === 'burn_ai_in_proposal' ? { ...b, onlyIfOptionIds: ['opt_app_risky'] } : b
      ),
    };
    const progress: PlayerProgress = {
      schemaVersion: PROGRESS_SCHEMA_VERSION,
      level: 1,
      exp: 0,
      deckCapacity: 6,
      unlockedCardIds: ['probe_detail', 'where_data', 'card_summarize', 'need_ai'],
      deckCardIds: ['probe_detail', 'where_data', 'card_summarize', 'need_ai'],
      stageDecks: { mock_case: ['probe_detail'] },
      stageRecords: {},
      settings: { muted: false, textSpeed: 'normal' },
    };
    const hearing = {
      ...createInitialHearingState(sc, progress.deckCardIds),
      panelStates: {
        p_root: 'unlocked' as const,
        p_data_mine: 'unlocked' as const,
        p_ai_mine: 'unlocked' as const,
        p_breakthrough: 'unlocked' as const,
      },
    };
    const finalWith = (approach: string) =>
      evaluateFinalResult({
        scenario: sc,
        hearing,
        proposalEvaluation: evaluateProposal(
          sc,
          { approach, scope: 'opt_scp_best' },
          hearing.panelStates
        ),
        objectionResults: [],
        progress,
        allCards: MOCK_CARDS,
        levelRules: MOCK_LEVEL_RULES,
      });
    expect(
      finalWith('opt_app_best').triggeredBurnouts.some((b) => b.id === 'burn_ai_in_proposal')
    ).toBe(false);
    expect(
      finalWith('opt_app_risky').triggeredBurnouts.some((b) => b.id === 'burn_ai_in_proposal')
    ).toBe(true);
  });

  it('buildDebriefReport は段階開示（A以下はmodelRoute=null＋別アプローチ提示、SはmodelRoute開示）で動作する', () => {
    const hearing = createInitialHearingState(MOCK_SCENARIO, [
      'probe_detail',
      'where_data',
      'card_summarize',
      'need_ai',
    ]);
    const baseResult = {
      scenarioId: MOCK_SCENARIO.id,
      rank: 'B' as const,
      totalScore: 72,
      cleared: true,
      axes: { discovery: 40, landmineAvoidance: 50, proposalQuality: 80, persuasion: 60 },
      unlockedPanelIds: ['p_root'],
      missedLandmineIds: ['p_data_mine', 'p_ai_mine'],
      triggeredBurnouts: [],
      proposalEvaluation: evaluateProposal(MOCK_SCENARIO, {}, hearing.panelStates),
      objectionResults: [],
      expGained: 80,
      previousLevel: 1,
      newLevel: 1,
      newlyUnlockedCardIds: [],
      previousDeckCapacity: 6,
      newDeckCapacity: 6,
    };

    const mockCardsById = Object.fromEntries(MOCK_CARDS.map((c) => [c.id, c]));
    const reportB = buildDebriefReport(
      MOCK_SCENARIO,
      hearing,
      baseResult,
      mockCardsById
    );
    expect(reportB.modelRoute).toBeNull();
    expect(reportB.alternativeApproaches.length).toBeGreaterThan(0);
    expect(reportB.openingStrategyHint.length).toBeGreaterThan(10);

    const reportS = buildDebriefReport(
      MOCK_SCENARIO,
      hearing,
      { ...baseResult, rank: 'S', totalScore: 100, unlockedPanelIds: MOCK_SCENARIO.panels.map((p) => p.id) },
      mockCardsById
    );
    expect(reportS.modelRoute).not.toBeNull();
    expect(reportS.modelRoute!.length).toBeGreaterThan(0);
  });
});

describe('aiHearingEngine deterministic guards & fallback', () => {
  it('sanitizeAiTurnResponse clamps trust, rejects invalid/demoted panels, and caps updates to 2', () => {
    const baseState = createInitialHearingState(MOCK_SCENARIO, ['probe_detail']);
    const stateWithUnlocked: HearingSessionState = {
      ...baseState,
      panelStates: {
        ...baseState.panelStates,
        p_root: 'unlocked',
        p_data_mine: 'hinted',
      },
    };

    const sanitized = sanitizeAiTurnResponse(
      {
        speakerId: 'non_existent_id',
        dialogue: 'なるほど、それについては制約があります。',
        expression: 'happy',
        trustDelta: 99,
        feedbackTag: 'good',
        panelUpdates: [
          { panelId: 'unknown_panel', nextState: 'unlocked' },
          { panelId: 'p_root', nextState: 'hinted' }, // 既unlocked→降格は拒否
          { panelId: 'p_data_mine', nextState: 'hinted' }, // 現状維持は拒否
          { panelId: 'p_data_mine', nextState: 'unlocked', evidenceQuote: 'スキャンPDFばかり', confidence: 1.5 },
          { panelId: 'p_ai_mine', nextState: 'hinted', confidence: 0.7 },
          { panelId: 'p_breakthrough', nextState: 'unlocked' }, // 3件目なので上限2枚でカット
        ],
        coachingFeedback: '具体的な制約へ踏み込めました。',
        goodPoints: ['データ実態の確認', '丁寧な聞き方', '3つ目はカット'],
        missingPoints: ['次の一手'],
      },
      stateWithUnlocked,
      MOCK_SCENARIO,
      '過去のPDFファイルはテキスト検索できますか？',
      'yamada',
      { source: 'llm', engine: 'claude:sonnet', latencyMs: 1200 }
    );

    expect(sanitized.clientReply.speakerId).toBe('yamada');
    expect(sanitized.clientReply.expression).toBe('impressed');
    expect(sanitized.trustDelta).toBe(14);
    expect(sanitized.feedbackTag).toBe('critical');
    expect(sanitized.panelUpdates).toHaveLength(2);
    expect(sanitized.panelUpdates[0]?.panelId).toBe('p_data_mine');
    expect(sanitized.panelUpdates[0]?.nextState).toBe('unlocked');
    expect(sanitized.panelUpdates[0]?.confidence).toBe(1);
    expect(sanitized.panelUpdates[1]?.panelId).toBe('p_ai_mine');
    expect(sanitized.aiCoachingMeta?.source).toBe('llm');
    expect(sanitized.aiCoachingMeta?.goodPoints).toHaveLength(2);
  });

  it('resolveAiTurnFallback strictly rejects vague questions and unlocks on concrete domain terms', () => {
    const state = createInitialHearingState(MOCK_SCENARIO, ['probe_detail']);

    const vague = resolveAiTurnFallback(state, '具体的に教えてください', MOCK_SCENARIO, 'yamada');
    expect(vague.feedbackTag).toBe('miss');
    expect(vague.trustDelta).toBeLessThan(0);
    expect(vague.panelUpdates).toHaveLength(0);
    expect(vague.aiCoachingMeta?.strictnessNote).toBeTruthy();

    const concrete = resolveAiTurnFallback(
      state,
      '共有フォルダの過去10年分の見積データって、Excelですか？それともスキャンPDFや手書きが多いんでしょうか？',
      MOCK_SCENARIO,
      'yamada'
    );
    expect(concrete.panelUpdates.length).toBeGreaterThan(0);
    expect(concrete.panelUpdates[0]?.panelId).toBe('p_data_mine');
    expect(concrete.trustDelta).toBeGreaterThan(0);
  });

  it('normalizeVoiceUtterance removes JP inter-char spaces and fixes common mishearings', () => {
    expect(normalizeVoiceUtterance('本来 の 業務 って いう の を 知り たい')).toBe(
      '本来の業務っていうのを知りたい'
    );
    expect(normalizeVoiceUtterance('上シスと常シスの話')).toBe('情シスと情シスの話');
    expect(normalizeVoiceUtterance('Slack bot を 使う')).toBe('Slack bot を使う');
  });

  describe('音声ノイズ耐性（case00_tutorial 実発話）', () => {
    const S = CASE_00_TUTORIAL_SCENARIO;
    const speaker = 'c0_it_lead';
    const realUtterances = [
      '本来 の 業務 って いう の を 知り たい ん です けど も 詳しく どう いう 流れ で 行っ てる か を 伺っ て も いい です か',
      '失礼しました上シスが本来の業務という部分でいて今回困っている内容のことについて具体的にお話を伺いたいです',
    ];

    it.each(realUtterances)('自然な導入・業務フロー質問は miss にせず前進させる: %s', (u) => {
      const state = createInitialHearingState(S, ['probe_detail']);
      const out = resolveAiTurnFallback(state, u, S, speaker);
      expect(out.feedbackTag).not.toBe('miss');
      expect(out.trustDelta).toBeGreaterThanOrEqual(0);
      expect(out.panelUpdates.length).toBeGreaterThan(0);
    });

    it('文脈ゼロの丸投げは引き続き厳格に弾く', () => {
      const state = createInitialHearingState(S, ['probe_detail']);
      for (const u of ['具体的に教えてください', '具体的に 教え て ください', '課題は何ですか？']) {
        const out = resolveAiTurnFallback(state, u, S, speaker);
        expect(out.feedbackTag).toBe('miss');
        expect(out.trustDelta).toBeLessThan(0);
        expect(out.panelUpdates).toHaveLength(0);
      }
    });
  });
});

describe('previewHearingQuestion（使用前の実質問プレビュー）', () => {
  const start = () => createInitialHearingState(MOCK_SCENARIO, ALL_MOCK_IDS);
  const card = (id: string) => MOCK_COMMON_CARDS.find((c) => c.id === id)!;
  const withQuestions = (): CaseScenario => {
    const sc = structuredClone(MOCK_SCENARIO);
    const t = sc.statements.find((s) => s.id === 'st_1')!.targets.find((x) => x.id === 't_data')!;
    t.reactions.where_data!.playerQuestion = '「共有フォルダ」には何年分の見積が入っていますか？';
    t.chainReactions!.data_quality!.playerQuestion = '中身を開いて実物を見せてください。';
    return sc;
  };

  it('choice3: 3択がある組み合わせは案内文のみで、聞き方の中身は出さない', () => {
    const p = previewHearingQuestion(start(), card('probe_detail'), MOCK_SCENARIO, 'st_1', 't_root');
    expect(p.kind).toBe('choice3');
    expect(p.text).toContain('3つの具体的な聞き方');
    expect(p.text).not.toContain('先週1週間');
  });

  it('exact: playerQuestion を外側カギカッコなしで返し、返答は含めない。hinted ではチェイン反応を優先', () => {
    const sc = withQuestions();
    const p = previewHearingQuestion(start(), CARDS_BY_ID['where_data']!, sc, 'st_1', 't_data');
    expect(p).toEqual({ kind: 'exact', text: '『共有フォルダ』には何年分の見積が入っていますか？' });
    expect(p.text).not.toContain('どっさり');
    const hinted = { ...start(), panelStates: { ...start().panelStates, p_data_mine: 'hinted' as const } };
    const c = previewHearingQuestion(hinted, CARDS_BY_ID['data_quality']!, sc, 'st_1', 't_data');
    expect(c).toEqual({ kind: 'exact', text: '中身を開いて実物を見せてください。' });
  });

  it('exact: チュートリアルの card_volume × 本来の業務 は数字・工数に噛み合う質問になる', () => {
    const scenario = CASE_00_TUTORIAL_SCENARIO;
    const st = scenario.statements.find((s) => s.targets.some((t) => t.id === 'c0_t2'))!;
    const concrete = COMMON_CARDS_BY_ID['card_volume']!;
    const state = createInitialHearingState(scenario, [concrete.id]);
    const p = previewHearingQuestion(state, concrete, scenario, st.id, 'c0_t2');
    expect(p.kind).toBe('exact');
    expect(p.text).toContain('時間');
    expect(p.text).not.toMatch(/[「『]{2}|[」』]{2}/);
  });

  it('generic: 専用反応がなければ exampleUtterance、空なら actionPreview', () => {
    const bare = { ...card('probe_detail'), id: 'no_such_card', exampleUtterance: '  ', actionPreview: '現場の事実を確認する' };
    expect(previewHearingQuestion(start(), bare, MOCK_SCENARIO, 'st_1', 't_root')).toEqual({
      kind: 'generic',
      text: '現場の事実を確認する',
    });
    expect(
      previewHearingQuestion(start(), { ...bare, exampleUtterance: 'ざっくり教えてください' }, MOCK_SCENARIO)
    ).toEqual({ kind: 'generic', text: 'ざっくり教えてください' });
  });
});

describe('新カード体系 共通5型 × CASE-01（case00_tutorial）', () => {
  const scenario = CASE_00_TUTORIAL_SCENARIO;
  const cardsById: Record<string, SkillCard> = Object.fromEntries(
    [
      ...scenario.commonCardIds.map((id) => COMMON_CARDS_BY_ID[id]!),
      ...scenario.caseCards,
    ].map((c) => [c.id, c])
  );
  const deck = Object.values(cardsById).map((c) => c.id);
  const t1Statement = scenario.statements.find((s) => s.targets.some((t) => t.id === 'c0_t1'))!;

  const play = async (
    state: HearingSessionState,
    cardId: string,
    targetId: string,
    questionChoiceId?: string
  ) => {
    const st = scenario.statements.find((s) => s.targets.some((t) => t.id === targetId))!;
    const input: HearingInput = {
      mode: 'card',
      cardId,
      statementId: st.id,
      targetId,
      questionChoiceId,
    };
    const outcome = await cardHearingEngine.resolveTurn(state, input, scenario, cardsById);
    return {
      outcome,
      next: applyHearingOutcome(state, input, outcome, cardsById, scenario),
    };
  };

  it('共通5型は situationTags 付きで、初期手札（共通5＋特化2＝7枚）が揃う', () => {
    expect(scenario.commonCardIds).toEqual([
      'card_details',
      'card_volume',
      'card_goal',
      'card_conditions',
      'card_align',
    ]);
    for (const id of scenario.commonCardIds) {
      expect(cardsById[id]!.situationTags?.length).toBeGreaterThanOrEqual(2);
    }
    expect(cardsById['card_details']!.situationTags).toEqual(['曖昧な内容', '業務が見えない']);
    const initialHand = deck.filter((id) => !cardsById[id]!.inspireWhen);
    expect(initialHand).toHaveLength(7);
    expect(createInitialHearingState(scenario, deck).handCardIds).toHaveLength(7);
    expect(t1Statement.text).not.toMatch(/多い・大変|規模が不明|曖昧な内容/);
  });

  it.each([
    ['card_details', 'card_volume'],
    ['card_volume', 'card_details'],
  ])('中身↔数字は順番を問わず補完チェインが成立する（%s → %s）', async (first, second) => {
    const s0 = createInitialHearingState(scenario, deck);
    const a = await play(s0, first, 'c0_t1');
    expect(a.outcome.trustDelta).toBeGreaterThanOrEqual(0);
    expect(a.next.panelStates['c0_p_root']).toBe('hinted');
    const b = await play(a.next, second, 'c0_t1');
    expect(b.next.panelStates['c0_p_root']).toBe('unlocked');
    expect(b.outcome.apRefund).toBe(1);
    expect(b.outcome.trustDelta).toBeGreaterThan(0);
  });

  it('自然な確認（共有フォルダ×中身/数字）は信頼を下げず partial、フォルダ・権限確認で確定する', async () => {
    const s0 = createInitialHearingState(scenario, deck);
    for (const id of ['card_details', 'card_volume']) {
      const r = await play(s0, id, 'c0_t3');
      expect(r.outcome.trustDelta).toBeGreaterThanOrEqual(0);
      expect(r.outcome.feedbackTag).toBe('partial');
      expect(r.next.panelStates['c0_p_data_mine']).toBe('hinted');
    }
    const best = await play(s0, 'c00_folder_check', 'c0_t3', 'c0_t3_c00_folder_check_best');
    expect(best.next.panelStates['c0_p_data_mine']).toBe('unlocked');
    expect(best.next.visibleStatementIds).toContain('c0_s4');
  });

  it('Non-Goals線引きは根拠（P-01＋P-04）不足なら大きく信頼を失い、根拠後の3択は best > ok > bad', async () => {
    const s0 = createInitialHearingState(scenario, deck);
    const unsafe = await play(s0, 'c00_scope_check', 'c0_t5');
    expect(unsafe.outcome.trustDelta).toBeLessThan(0);
    expect(unsafe.next.panelStates['c0_p_scope_fit']).not.toBe('unlocked');

    const base: HearingSessionState = {
      ...s0,
      remainingAp: 8,
      panelStates: { ...s0.panelStates, c0_p_root: 'hinted', c0_p_budget: 'hinted' },
    };
    const trusts: Record<string, number> = {};
    for (const g of ['best', 'ok', 'bad']) {
      const r = await play(base, 'c00_scope_check', 'c0_t5', `c0_t5_c00_scope_check_${g}`);
      trusts[g] = r.outcome.trustDelta;
      if (g === 'best') expect(r.next.panelStates['c0_p_scope_fit']).toBe('unlocked');
    }
    expect(trusts['best']).toBeGreaterThan(trusts['ok']!);
    expect(trusts['ok']).toBeGreaterThan(trusts['bad']!);
  });

  it('別の論点への数字確認を続けても尋問扱いにならない（件数→工数は普通の業務把握）', async () => {
    const s0 = createInitialHearingState(scenario, deck);
    const first = await play(s0, 'card_volume', 'c0_t2');
    const second = await play(first.next, 'card_volume', 'c0_t1');
    expect(second.outcome.coachingFeedback).not.toContain('詰問');
    expect(second.outcome.clientReply.dialogue).not.toContain('詰められている');
    expect(second.outcome.trustDelta).toBeGreaterThanOrEqual(0);
    expect(second.next.panelStates['c0_p_root']).toBe('hinted');
  });

  it('同じ発言に同じカードを続けても、聞いていない事実は出ず、軽く別観点へ促されるだけ（P0-2）', async () => {
    const s0 = createInitialHearingState(scenario, deck);
    // 中身→中身: 月120件・7割を勝手に引用して真因確定してはいけない
    const d1 = await play(s0, 'card_details', 'c0_t1');
    const d2 = await play(d1.next, 'card_details', 'c0_t1');
    expect(d2.outcome.isRepeatProbe).toBe(true);
    expect(d2.next.panelStates['c0_p_root']).toBe('hinted');
    expect(d2.outcome.apRefund).toBe(0);
    expect(d2.outcome.playerQuestion).not.toMatch(/120|7割/);
    expect(d2.outcome.clientReply.dialogue).not.toMatch(/120|7割|84/);
    expect(d2.outcome.clientReply.dialogue).toContain('先ほど');
    expect(d2.outcome.coachingFeedback).not.toContain('チェイン');
    expect(d2.next.confirmedFactIds).not.toContain('c0_f_root_volume');
    // 異なる観点（数字）なら補完チェインが成立する
    const v = await play(d2.next, 'card_volume', 'c0_t1');
    expect(v.next.panelStates['c0_p_root']).toBe('unlocked');
    expect(v.outcome.apRefund).toBe(1);

    // 目的→目的: 未確認の月40時間でKPI確定してはいけない
    const g1 = await play(s0, 'card_goal', 'c0_t2');
    const g2 = await play(g1.next, 'card_goal', 'c0_t2');
    expect(g2.outcome.isRepeatProbe).toBe(true);
    expect(g2.next.panelStates['c0_p_metric']).toBe('hinted');
    expect(g2.outcome.clientReply.dialogue).not.toMatch(/40時間|20時間/);
    const n = await play(g2.next, 'card_volume', 'c0_t2');
    expect(n.next.panelStates['c0_p_metric']).toBe('unlocked');
  });

  it('△の聞き方で数字を聞けていないときは、後から中身を聞いても数字入りチェインにならない', async () => {
    const s0 = createInitialHearingState(scenario, deck);
    const ok = await play(s0, 'card_volume', 'c0_t1', 'c0_t1_card_volume_ok');
    expect(ok.next.panelStates['c0_p_root']).toBe('hinted');
    expect(ok.next.confirmedFactIds ?? []).not.toContain('c0_f_root_volume');
    const d = await play(ok.next, 'card_details', 'c0_t1');
    expect(d.outcome.clientReply.dialogue).not.toMatch(/120|7割|84/);
    expect(d.next.panelStates['c0_p_root']).toBe('hinted');
  });

  it('スコープ線引きは、未確認の数字（7割・4週間・150万円）を引用して成功しない（P0-2）', async () => {
    const s0 = createInitialHearingState(scenario, deck);
    // 中身(t1)＋目的(t4)だけで両パネルは hinted。数字は誰も聞いていない
    const a = await play(s0, 'card_details', 'c0_t1');
    const b = await play(a.next, 'card_goal', 'c0_t4');
    expect(b.next.panelStates['c0_p_root']).toBe('hinted');
    expect(b.next.panelStates['c0_p_budget']).toBe('hinted');
    for (const g of ['best', 'ok', 'bad']) {
      const r = await play(b.next, 'c00_scope_check', 'c0_t5', `c0_t5_c00_scope_check_${g}`);
      expect(r.outcome.playerQuestion).not.toMatch(/7割|4週間|150万/);
      expect(r.outcome.clientReply.dialogue).not.toMatch(/7割|4週間|150万/);
    }
  });

  it('全カードのプレビューに二重カギカッコが出ない', () => {
    const s0 = createInitialHearingState(scenario, deck);
    for (const st of scenario.statements) {
      for (const t of st.targets) {
        for (const id of deck) {
          const p = previewHearingQuestion(s0, cardsById[id]!, scenario, st.id, t.id);
          expect(p.text).not.toMatch(/[「『]{2}|[」』]{2}/);
        }
      }
    }
  });
});


describe('Astra監査 回帰: CASE-01（case00_tutorial）ヒアリングの会話整合', () => {
  const scenario = CASE_00_TUTORIAL_SCENARIO;
  const cardsById: Record<string, SkillCard> = Object.fromEntries(
    [
      ...scenario.commonCardIds.map((id) => COMMON_CARDS_BY_ID[id]!),
      ...scenario.caseCards,
    ].map((c) => [c.id, c])
  );
  const deck = Object.values(cardsById).map((c) => c.id);

  const play = async (
    state: HearingSessionState,
    cardId: string,
    targetId: string,
    questionChoiceId?: string,
    recoveryChoiceId?: string
  ) => {
    const st = scenario.statements.find((s) => s.targets.some((t) => t.id === targetId))!;
    const input: HearingInput = {
      mode: 'card',
      cardId,
      statementId: st.id,
      targetId,
      questionChoiceId,
      recoveryChoiceId,
    };
    const outcome = await cardHearingEngine.resolveTurn(state, input, scenario, cardsById);
    return { outcome, next: applyHearingOutcome(state, input, outcome, cardsById, scenario) };
  };
  const fresh = () => createInitialHearingState(scenario, deck);

  it('P1-2: △（Slackだけ）から正しく言い直すと、聞いた数字を忘れずに次の中身質問でチェイン確定する', async () => {
    const ok = await play(fresh(), 'card_volume', 'c0_t1', 'c0_t1_card_volume_ok');
    expect(ok.outcome.questionChoiceGrade).toBe('ok');
    expect(ok.outcome.clientReply.dialogue).toContain('メール');
    expect(ok.next.panelStates['c0_p_root']).toBe('hinted');
    expect(ok.next.confirmedFactIds ?? []).not.toContain('c0_f_root_volume');

    const rec = await play(fresh(), 'card_volume', 'c0_t1', 'c0_t1_card_volume_ok', 'c0_t1_rec_ok');
    expect(rec.outcome.recovery?.success).toBe(true);
    expect(rec.outcome.clientReply.dialogue).toMatch(/120件/);
    expect(rec.next.confirmedFactIds).toContain('c0_f_root_volume');
    // 言い直し後は「既知の数字」を前提に、中身を聞けば真因が確定する（既知情報を忘れない）
    const chain = await play(rec.next, 'card_details', 'c0_t1');
    expect(chain.next.panelStates['c0_p_root']).toBe('unlocked');
    expect(chain.outcome.apRefund).toBe(1);

    // 惜しい言い直しは、相手の違和感（メール分の抜け）を解消できず確定しない
    const miss = await play(fresh(), 'card_volume', 'c0_t1', 'c0_t1_card_volume_ok', 'c0_t1_rec_miss');
    expect(miss.outcome.recovery?.success).toBe(false);
    expect(miss.next.panelStates['c0_p_root']).toBe('hinted');
    expect(miss.next.confirmedFactIds ?? []).not.toContain('c0_f_root_volume');
  });

  it('P1-2: 4組の△すべてに、相手の引っかかりを拾う正解の言い直しと、惜しい言い直しがある', () => {
    for (const st of scenario.statements) {
      for (const t of st.targets) {
        for (const [cardId, choices] of Object.entries(t.questionChoices ?? {})) {
          const ok = choices.find((c) => c.grade === 'ok')!;
          expect(ok.recoveryChoices, `${t.id}/${cardId}`).toHaveLength(2);
          expect(ok.recoveryChoices!.filter((r) => r.isCorrect)).toHaveLength(1);
          // 言い直しは、元の△発言とは別の文面で、相手の違和感に応答している
          for (const r of ok.recoveryChoices!) expect(r.utterance).not.toBe(ok.utterance);
          expect(ok.dialogueOverride).toBeTruthy();
        }
      }
    }
  });

  it('P1-3: 追加証言の2週間は新しい制約として扱われ、先に範囲合意があっても「確認済み」と叱られない', async () => {
    let state: HearingSessionState = {
      ...fresh(),
      remainingAp: 8,
      panelStates: {
        ...fresh().panelStates,
        c0_p_root: 'hinted',
        c0_p_budget: 'hinted',
        c0_p_scope_fit: 'unlocked',
        c0_p_data_mine: 'unlocked',
      },
    };
    state = { ...state, visibleStatementIds: [...state.visibleStatementIds, 'c0_s4'] };
    const align = await play(state, 'card_align', 'c0_t6');
    expect(align.outcome.clientReply.dialogue).not.toContain('先ほど確認済み');
    expect(align.outcome.clientReply.dialogue).toContain('承認待ち');
    const scope = await play(state, 'c00_scope_check', 'c0_t6', 'c0_t6_c00_scope_check_best');
    expect(scope.outcome.clientReply.dialogue).toContain('承認');
    expect(scope.outcome.trustDelta).toBeGreaterThan(0);
    // フォルダ・権限カードは「中身をもう一度確認」と叱られず、権限変更の担当確認として自然に返る
    const folder = await play(state, 'c00_folder_check', 'c0_t6');
    expect(folder.outcome.trustDelta).toBeGreaterThanOrEqual(0);
    expect(folder.outcome.clientReply.dialogue).toContain('権限');
  });

  it('c0_t6: P-03確定済みでも、c0_t6を自力で攻略するまで✅にならず、攻略後に✅になる。根拠不足なら案内が出る', async () => {
    let state: HearingSessionState = {
      ...fresh(),
      remainingAp: 8,
      panelStates: {
        ...fresh().panelStates,
        c0_p_root: 'hinted',
        c0_p_budget: 'hinted',
        c0_p_scope_fit: 'unlocked',
      },
    };
    state = { ...state, visibleStatementIds: [...state.visibleStatementIds, 'c0_s4'] };
    expect(isTargetResolved(state, scenario, 'c0_s4', 'c0_t6')).toBe(false);
    const done = await play(state, 'c00_scope_check', 'c0_t6', 'c0_t6_c00_scope_check_best');
    expect(isTargetResolved(done.next, scenario, 'c0_s4', 'c0_t6')).toBe(true);
    const lacking: HearingSessionState = { ...state, panelStates: { ...state.panelStates, c0_p_root: 'locked', c0_p_budget: 'locked' } };
    const guide = getHighRiskGuide(lacking, cardsById['c00_scope_check']!, scenario, 'c0_t6');
    expect(guide?.message).toContain('先に');
    expect(getHighRiskGuide(state, cardsById['c00_scope_check']!, scenario, 'c0_t6')).toBeNull();
  });

  it('P1-3: 自然な具体例質問（申請・承認・実行は誰か）はミス扱いにならない', async () => {
    const r = await play(fresh(), 'card_details', 'c0_t5');
    expect(r.outcome.feedbackTag).toBe('partial');
    expect(r.outcome.trustDelta).toBeGreaterThanOrEqual(0);
    expect(r.outcome.clientReply.dialogue).toMatch(/申請|承認/);
  });

  it('P1-3: 質問プレビューが確定表示のとき、実際に投げる質問と一致する', async () => {
    const s0 = fresh();
    for (const st of scenario.statements) {
      for (const t of st.targets) {
        for (const id of deck) {
          const card = cardsById[id]!;
          const preview = previewHearingQuestion(s0, card, scenario, st.id, t.id);
          if (preview.kind !== 'exact') continue;
          const { outcome } = await play(s0, id, t.id);
          expect(outcome.playerQuestion, `${t.id}/${id}`).toBe(preview.text);
        }
      }
    }
  });

  it('P1-4: 件数→工数のように論点が違う数字確認は、続けても信頼が下がらず相手も詰問と言わない', async () => {
    const a = await play(fresh(), 'card_volume', 'c0_t1');
    const b = await play(a.next, 'card_volume', 'c0_t2');
    expect(b.outcome.trustDelta).toBeGreaterThanOrEqual(0);
    expect(b.outcome.clientReply.dialogue).not.toMatch(/詰め|尋問/);
    expect(b.outcome.clientReply.dialogue).not.toContain('数字・工数');
  });

  it('P1-6: 数字は「数えていません」と言った直後に「先月数えた」と食い違わない', () => {
    const t1 = scenario.statements.find((s) => s.id === 'c0_s1')!.targets[0]!;
    const details = t1.reactions['card_details']!.dialogue;
    expect(details).not.toContain('数えていません');
    const ok = t1.questionChoices!['card_volume']!.find((c) => c.grade === 'ok')!;
    expect(ok.dialogueOverride).not.toContain('ちゃんと数えて');
    expect(ok.recoveryChoices!.find((r) => r.isCorrect)!.dialogue).not.toContain('先月ちょうど数えた');
  });

  it('P1-6: 突発見積もりの◎は、人事確認前の実装費を「確定」と約束しない', () => {
    const ev = scenario.interruptEvent!;
    const best = ev.choices.find((c) => c.grade === 'best')!;
    expect(best.utterance).not.toMatch(/実装費も確定/);
    expect(best.utterance).toContain('前提付き概算');
    const ok = ev.choices.find((c) => c.grade === 'ok')!;
    expect(ok.utterance).toContain('確定します');
    expect(ok.trustDelta).toBeLessThan(0);
  });

  it('P0-6: 機密混在は「新しく起きる危険」ではなく、すでに全社員が閲覧できる設定として扱い、閲覧制限の連絡を促す', async () => {
    const panel = scenario.panels.find((p) => p.id === 'c0_p_data_mine')!;
    expect(panel.summary).toContain('ボットを入れる前から見える');
    expect(panel.summary).toMatch(/閲覧制限/);
    expect(panel.title + panel.summary).not.toContain('給与規程');
    const r = await play(fresh(), 'c00_folder_check', 'c0_t3', 'c0_t3_c00_folder_check_best');
    expect(r.outcome.clientReply.dialogue).toMatch(/個人別/);
    expect(r.outcome.clientReply.dialogue).toContain('閲覧制限');
    expect(r.outcome.clientReply.dialogue).toContain('中村');
  });

  it('P0-2: スコープ合意とは別の判断として、分離2週間（t6）を新しい制約の反応で扱う（スコープ線引きの数字を引用しない）', async () => {
    const base: HearingSessionState = {
      ...fresh(),
      panelStates: { ...fresh().panelStates, c0_p_root: 'hinted', c0_p_budget: 'hinted' },
    };
    const r = await play(base, 'c00_scope_check', 'c0_t6', 'c0_t6_c00_scope_check_best');
    expect(r.outcome.playerQuestion).not.toMatch(/7割|150万/);
    expect(r.outcome.clientReply.dialogue).not.toMatch(/7割|150万/);
  });
});

describe('会話ツリー: 相手の返答から次の語句が生える（CASE-01 c0_t1 / c0_t2）', () => {
  const scenario = CASE_00_TUTORIAL_SCENARIO;
  const cardsById: Record<string, SkillCard> = Object.fromEntries(
    [
      ...scenario.commonCardIds.map((id) => COMMON_CARDS_BY_ID[id]!),
      ...scenario.caseCards,
    ].map((c) => [c.id, c])
  );
  const deck = Object.values(cardsById).map((c) => c.id);
  const fresh = () => createInitialHearingState(scenario, deck);
  const play = async (
    state: HearingSessionState,
    cardId: string,
    targetId: string,
    questionChoiceId?: string,
    recoveryChoiceId?: string
  ) => {
    const st = scenario.statements.find((s) => s.targets.some((t) => t.id === targetId))!;
    const input: HearingInput = {
      mode: 'card',
      cardId,
      statementId: st.id,
      targetId,
      questionChoiceId,
      recoveryChoiceId,
    };
    const outcome = await cardHearingEngine.resolveTurn(state, input, scenario, cardsById);
    return { outcome, next: applyHearingOutcome(state, input, outcome, cardsById, scenario) };
  };
  const resolved = (state: HearingSessionState, sid: string, tid: string) =>
    isTargetResolved(state, scenario, sid, tid);

  it('c0_t1 中身 → 追加証言⑤ → c0_t7 に数字（勝負どころ3択◎）で P-01 確定＆チェイン', async () => {
    const a = await play(fresh(), 'card_details', 'c0_t1');
    expect(a.next.panelStates['c0_p_root']).toBe('hinted');
    expect(a.outcome.newStatementIds).toEqual(['c0_s5_detail']);
    expect(a.next.visibleStatementIds).toContain('c0_s5_detail');
    expect(a.next.hotTargetIds).toContain('c0_t7');
    expect(resolved(a.next, 'c0_s1', 'c0_t1')).toBe(false);

    const b = await play(a.next, 'card_volume', 'c0_t7', 'c0_t7_card_volume_best');
    expect(b.next.panelStates['c0_p_root']).toBe('unlocked');
    expect(b.outcome.apRefund).toBe(1);
    expect(b.outcome.clientReply.dialogue).toMatch(/120件/);
    expect(b.next.confirmedFactIds).toEqual(
      expect.arrayContaining(['c0_f_root_content', 'c0_f_root_volume'])
    );
    expect(resolved(b.next, 'c0_s1', 'c0_t1')).toBe(true);
    expect(resolved(b.next, 'c0_s5_detail', 'c0_t7')).toBe(true);
  });

  it('c0_t1 数字（△→正しい言い直し）→ 追加証言⑤ → c0_t8 に中身で P-01 確定＆チェイン', async () => {
    const a = await play(fresh(), 'card_volume', 'c0_t1', 'c0_t1_card_volume_ok', 'c0_t1_rec_ok');
    expect(a.outcome.recovery?.success).toBe(true);
    expect(a.next.panelStates['c0_p_root']).toBe('hinted');
    expect(a.next.visibleStatementIds).toContain('c0_s5_volume');
    expect(a.next.confirmedFactIds).toContain('c0_f_root_volume');

    const b = await play(a.next, 'card_details', 'c0_t8');
    expect(b.next.panelStates['c0_p_root']).toBe('unlocked');
    expect(b.outcome.apRefund).toBe(1);
    expect(b.outcome.clientReply.dialogue).toMatch(/経費精算.*PC申請.*VPN/);
    expect(resolved(b.next, 'c0_s1', 'c0_t1')).toBe(true);
    expect(resolved(b.next, 'c0_s5_volume', 'c0_t8')).toBe(true);
  });

  it('c0_t1 数字（◎）でも追加証言⑤が出る。△のまま言い直さない場合は出ない', async () => {
    const best = await play(fresh(), 'card_volume', 'c0_t1', 'c0_t1_card_volume_best');
    expect(best.next.visibleStatementIds).toContain('c0_s5_volume');
    const ok = await play(fresh(), 'card_volume', 'c0_t1', 'c0_t1_card_volume_ok');
    expect(ok.next.visibleStatementIds).not.toContain('c0_s5_volume');
    const miss = await play(fresh(), 'card_volume', 'c0_t1', 'c0_t1_card_volume_ok', 'c0_t1_rec_miss');
    expect(miss.next.visibleStatementIds).not.toContain('c0_s5_volume');
  });

  it('c0_t7 の数字3択（△→言い直し）も言い直し成功で P-01 確定', async () => {
    const a = await play(fresh(), 'card_details', 'c0_t1');
    const ok = await play(a.next, 'card_volume', 'c0_t7', 'c0_t7_card_volume_ok');
    expect(ok.next.panelStates['c0_p_root']).toBe('hinted');
    const rec = await play(a.next, 'card_volume', 'c0_t7', 'c0_t7_card_volume_ok', 'c0_t7_rec_ok');
    expect(rec.outcome.recovery?.success).toBe(true);
    expect(rec.next.panelStates['c0_p_root']).toBe('unlocked');
    expect(rec.outcome.apRefund).toBe(1);
  });

  it('c0_t2 数字 → 追加証言⑥ → c0_t9 に目的で P-02 確定＆チェイン', async () => {
    const a = await play(fresh(), 'card_volume', 'c0_t2');
    expect(a.next.panelStates['c0_p_metric']).toBe('hinted');
    expect(a.next.visibleStatementIds).toContain('c0_s6_volume');
    const b = await play(a.next, 'card_goal', 'c0_t9');
    expect(b.next.panelStates['c0_p_metric']).toBe('unlocked');
    expect(b.outcome.apRefund).toBe(1);
    expect(b.outcome.clientReply.dialogue).toMatch(/月20時間/);
    expect(resolved(b.next, 'c0_s1', 'c0_t2')).toBe(true);
    expect(resolved(b.next, 'c0_s6_volume', 'c0_t9')).toBe(true);
  });

  it('c0_t2 目的 → 追加証言⑥ → c0_t10 に数字で P-02 確定＆チェイン', async () => {
    const a = await play(fresh(), 'card_goal', 'c0_t2');
    expect(a.next.panelStates['c0_p_metric']).toBe('hinted');
    expect(a.next.visibleStatementIds).toContain('c0_s6_goal');
    const b = await play(a.next, 'card_volume', 'c0_t10');
    expect(b.next.panelStates['c0_p_metric']).toBe('unlocked');
    expect(b.outcome.apRefund).toBe(1);
    expect(b.outcome.clientReply.dialogue).toMatch(/月40時間/);
    expect(resolved(b.next, 'c0_s1', 'c0_t2')).toBe(true);
    expect(resolved(b.next, 'c0_s6_goal', 'c0_t10')).toBe(true);
  });

  it('安全網: 親（c0_t1 / c0_t2）側で補完しても確定し、生えた子語句も✅になる', async () => {
    const a = await play(fresh(), 'card_details', 'c0_t1');
    const b = await play(a.next, 'card_volume', 'c0_t1');
    expect(b.next.panelStates['c0_p_root']).toBe('unlocked');
    expect(resolved(b.next, 'c0_s1', 'c0_t1')).toBe(true);
    expect(resolved(b.next, 'c0_s5_detail', 'c0_t7')).toBe(true);

    const c = await play(fresh(), 'card_goal', 'c0_t2');
    const d = await play(c.next, 'card_volume', 'c0_t2');
    expect(d.next.panelStates['c0_p_metric']).toBe('unlocked');
    expect(resolved(d.next, 'c0_s6_goal', 'c0_t10')).toBe(true);
  });

  it('P0-2: 同じカード2連打（親でも子でも）では、聞いていない数字・目的が出ず確定しない', async () => {
    // 親: 中身→中身
    const a = await play(fresh(), 'card_details', 'c0_t1');
    const a2 = await play(a.next, 'card_details', 'c0_t1');
    expect(a2.outcome.isRepeatProbe).toBe(true);
    expect(a2.next.panelStates['c0_p_root']).toBe('hinted');
    expect(a2.outcome.clientReply.dialogue).not.toMatch(/120|7割|84/);
    // 子: 中身→(c0_t7)中身 は新しい数字を出さない
    const a3 = await play(a.next, 'card_details', 'c0_t7');
    expect(a3.next.panelStates['c0_p_root']).toBe('hinted');
    expect(a3.outcome.clientReply.dialogue).not.toMatch(/120|7割|84/);
    expect(a3.next.confirmedFactIds).not.toContain('c0_f_root_volume');
    // 親: 数字→数字、子 c0_t8 に数字
    const b = await play(fresh(), 'card_volume', 'c0_t1');
    const b2 = await play(b.next, 'card_volume', 'c0_t1');
    expect(b2.outcome.isRepeatProbe).toBe(true);
    expect(b2.next.panelStates['c0_p_root']).toBe('hinted');
    const b3 = await play(b.next, 'card_volume', 'c0_t8');
    expect(b3.next.panelStates['c0_p_root']).toBe('hinted');
    expect(b3.outcome.clientReply.dialogue).not.toMatch(/経費精算.*PC申請/);
    // c0_t2 系: 数字→数字、目的→目的
    const c = await play(fresh(), 'card_volume', 'c0_t2');
    const c2 = await play(c.next, 'card_volume', 'c0_t2');
    expect(c2.outcome.isRepeatProbe).toBe(true);
    expect(c2.next.panelStates['c0_p_metric']).toBe('hinted');
    const c3 = await play(c.next, 'card_volume', 'c0_t9');
    expect(c3.next.panelStates['c0_p_metric']).toBe('hinted');
    expect(c3.outcome.clientReply.dialogue).not.toMatch(/月20時間|半分/);
    const d = await play(fresh(), 'card_goal', 'c0_t2');
    const d2 = await play(d.next, 'card_goal', 'c0_t2');
    expect(d2.outcome.isRepeatProbe).toBe(true);
    expect(d2.next.panelStates['c0_p_metric']).toBe('hinted');
    const d3 = await play(d.next, 'card_goal', 'c0_t10');
    expect(d3.next.panelStates['c0_p_metric']).toBe('hinted');
    expect(d3.outcome.clientReply.dialogue).not.toMatch(/月40時間/);
  });

  it('c0_t6（新しい制約）は会話ツリーではなく、独立して攻略するまで✅にならない', async () => {
    expect(isConversationTreeChild(scenario, 'c0_s4', 'c0_p_scope_fit')).toBe(false);
    expect(isConversationTreeChild(scenario, 'c0_s5_detail', 'c0_p_root')).toBe(true);
    expect(isConversationTreeChild(scenario, 'c0_s5_volume', 'c0_p_root')).toBe(true);
    expect(isConversationTreeChild(scenario, 'c0_s6_volume', 'c0_p_metric')).toBe(true);
    expect(isConversationTreeChild(scenario, 'c0_s6_goal', 'c0_p_metric')).toBe(true);
  });

  it('プレビューは実際に投げる質問と一致し、ツリーの子語句でも二重カギカッコが出ない', async () => {
    const a = await play(fresh(), 'card_details', 'c0_t1');
    for (const tid of ['c0_t7']) {
      const st = scenario.statements.find((s) => s.targets.some((t) => t.id === tid))!;
      for (const id of deck) {
        const card = cardsById[id]!;
        const p = previewHearingQuestion(a.next, card, scenario, st.id, tid);
        expect(p.text).not.toMatch(/[「『]{2}|[」』]{2}/);
        if (p.kind !== 'exact') continue;
        const { outcome } = await play(a.next, id, tid);
        expect(outcome.playerQuestion, `${tid}/${id}`).toBe(p.text);
      }
    }
  });
});
