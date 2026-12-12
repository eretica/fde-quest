import type {
  AiCoachingMeta,
  CaseScenario,
  Expression,
  FeedbackTag,
  HearingEngineAdapter,
  HearingInput,
  HearingSessionState,
  HearingTurnOutcome,
  PanelRevealState,
  PanelStateUpdate,
  RequirementPanel,
  SkillCard,
} from '@/types';

const VALID_EXPRESSIONS: ReadonlySet<Expression> = new Set([
  'neutral',
  'guarded',
  'sweating',
  'impressed',
  'angry',
]);

const VALID_FEEDBACK_TAGS: ReadonlySet<FeedbackTag> = new Set([
  'critical',
  'partial',
  'miss',
  'landmine_hit',
  'rapport',
]);

const REVEAL_RANK: Record<PanelRevealState, number> = {
  locked: 0,
  hinted: 1,
  unlocked: 2,
};

export interface AiServerHealth {
  online: boolean;
  engine?: string;
  claudeAvailable?: boolean;
  codexAvailable?: boolean;
}

export interface RawAiTurnResult {
  speakerId?: unknown;
  dialogue?: unknown;
  expression?: unknown;
  trustDelta?: unknown;
  feedbackTag?: unknown;
  cutInText?: unknown;
  panelUpdates?: unknown;
  coachingFeedback?: unknown;
  goodPoints?: unknown;
  missingPoints?: unknown;
  strictnessNote?: unknown;
}

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

function normalizeExpression(raw: unknown): Expression {
  if (typeof raw !== 'string') return 'neutral';
  const lower = raw.trim().toLowerCase();
  if (VALID_EXPRESSIONS.has(lower as Expression)) {
    return lower as Expression;
  }
  if (lower === 'happy' || lower === 'surprised' || lower === 'smile') {
    return 'impressed';
  }
  if (lower === 'annoyed' || lower === 'mad') {
    return 'angry';
  }
  if (lower === 'troubled' || lower === 'nervous' || lower === 'worried') {
    return 'sweating';
  }
  return 'neutral';
}

function normalizeFeedbackTag(raw: unknown, hasUnlock: boolean): FeedbackTag {
  if (typeof raw === 'string') {
    const lower = raw.trim().toLowerCase();
    if (VALID_FEEDBACK_TAGS.has(lower as FeedbackTag)) {
      return lower as FeedbackTag;
    }
    if (lower === 'good') {
      return hasUnlock ? 'critical' : 'partial';
    }
  }
  return hasUnlock ? 'critical' : 'partial';
}

function toCleanStringArray(raw: unknown, limit = 2): string[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) => (typeof item === 'string' ? item.trim() : ''))
    .filter(Boolean)
    .slice(0, limit);
}

/**
 * LLM の生JSON出力を、決定論的ルールで厳格にサニタイズ＆正規化する。
 * - 存在しない panelId を除外
 * - 既に unlocked のパネルや降格更新を拒否
 * - 1ターンあたりの更新枚数を最大2枚に制限
 * - trustDelta を [-18, +14] にクランプ
 * - 不正な speakerId / expression / feedbackTag を正規化
 */
export function sanitizeAiTurnResponse(
  raw: RawAiTurnResult,
  state: HearingSessionState,
  scenario: CaseScenario,
  utterance: string,
  fallbackSpeakerId: string,
  meta: {
    source: 'llm' | 'offline';
    engine?: string;
    latencyMs?: number;
  }
): HearingTurnOutcome {
  const validSpeakerIds = new Set(scenario.characters.map((c) => c.id));
  const rawSpeaker =
    typeof raw.speakerId === 'string' ? raw.speakerId.trim() : '';
  const speakerId = validSpeakerIds.has(rawSpeaker)
    ? rawSpeaker
    : validSpeakerIds.has(fallbackSpeakerId)
      ? fallbackSpeakerId
      : scenario.characters[0]?.id ?? '';

  const panelsById = new Map<string, RequirementPanel>(
    scenario.panels.map((p) => [p.id, p])
  );

  const sanitizedUpdates: PanelStateUpdate[] = [];
  const seenPanelIds = new Set<string>();

  if (Array.isArray(raw.panelUpdates)) {
    for (const item of raw.panelUpdates) {
      if (sanitizedUpdates.length >= 2) break;
      if (!item || typeof item !== 'object') continue;
      const obj = item as Record<string, unknown>;
      const panelId = typeof obj.panelId === 'string' ? obj.panelId.trim() : '';
      if (!panelId || seenPanelIds.has(panelId) || !panelsById.has(panelId)) {
        continue;
      }
      const nextStateRaw =
        typeof obj.nextState === 'string' ? obj.nextState.trim() : '';
      if (nextStateRaw !== 'hinted' && nextStateRaw !== 'unlocked') {
        continue;
      }
      const currentState: PanelRevealState =
        state.panelStates[panelId] ?? 'locked';
      // 降格・現状維持は一切許可しない
      if (REVEAL_RANK[nextStateRaw] <= REVEAL_RANK[currentState]) {
        continue;
      }

      const evidenceQuote =
        typeof obj.evidenceQuote === 'string' && obj.evidenceQuote.trim()
          ? obj.evidenceQuote.trim().slice(0, 140)
          : undefined;
      const rawConf =
        typeof obj.confidence === 'number' && Number.isFinite(obj.confidence)
          ? clamp(obj.confidence, 0, 1)
          : nextStateRaw === 'unlocked'
            ? 0.85
            : 0.6;

      seenPanelIds.add(panelId);
      sanitizedUpdates.push({
        panelId,
        previousState: currentState,
        nextState: nextStateRaw,
        evidenceQuote,
        confidence: rawConf,
      });
    }
  }

  const hasUnlocked = sanitizedUpdates.some((u) => u.nextState === 'unlocked');
  const rawTrust =
    typeof raw.trustDelta === 'number' && Number.isFinite(raw.trustDelta)
      ? Math.round(raw.trustDelta)
      : hasUnlocked
        ? 8
        : 0;
  const trustDelta = clamp(rawTrust, -18, 14);

  const expression = normalizeExpression(raw.expression);
  const feedbackTag = normalizeFeedbackTag(raw.feedbackTag, hasUnlocked);

  const dialogue =
    typeof raw.dialogue === 'string' && raw.dialogue.trim()
      ? raw.dialogue.trim()
      : 'すみません、もう少し具体的な観点に絞ってお聞きいただけますか？';

  const cutInText =
    typeof raw.cutInText === 'string' && raw.cutInText.trim()
      ? raw.cutInText.trim().slice(0, 24)
      : undefined;

  const coachingFeedback =
    typeof raw.coachingFeedback === 'string' && raw.coachingFeedback.trim()
      ? raw.coachingFeedback.trim()
      : '相手の業務文脈・数値・制約のどれを確かめたいかを具体化して切り込むと、核心を引き出せます。';

  const strictnessNote =
    typeof raw.strictnessNote === 'string' && raw.strictnessNote.trim()
      ? raw.strictnessNote.trim()
      : undefined;

  const aiCoachingMeta: AiCoachingMeta = {
    source: meta.source,
    engine: meta.engine,
    latencyMs: meta.latencyMs,
    goodPoints: toCleanStringArray(raw.goodPoints, 2),
    missingPoints: toCleanStringArray(raw.missingPoints, 2),
    strictnessNote,
  };

  const apCost = 1;
  const apRefund = 0;
  const nextTrust = clamp(state.trust + trustDelta, 0, state.maxTrust);
  const nextAp = clamp(state.remainingAp - apCost + apRefund, 0, state.maxAp);
  const isTrustDepleted = nextTrust <= 0;

  return {
    playerQuestion: utterance.trim(),
    clientReply: {
      speakerId,
      dialogue,
      expression,
    },
    panelUpdates: sanitizedUpdates,
    newStatementIds: [],
    apCost,
    apRefund,
    trustDelta,
    feedbackTag,
    cutInText,
    coachingFeedback,
    aiCoachingMeta,
    inspiredCardIds: [],
    isTrustDepleted,
    shouldAdvanceToProposal: !isTrustDepleted && nextAp <= 0,
  };
}

// ---------------------------------------------------------------------------
// オフライン体験フォールバック（ローカルAIサーバー未起動時の厳格決定論エンジン）
// ---------------------------------------------------------------------------

const VAGUE_PATTERNS: RegExp[] = [
  /^(具体的に|くわしく|詳しく|もっと詳しく|詳細を|課題は|問題点は|困っていることは|どうしたい|どうなって)/,
  /^(教えてください|聞かせてください|どうですか|何ですか|よろしく)[？?。!！]*$/,
];

function extractKeywords(text: string): string[] {
  const matches =
    text.match(/[一-龥々ァ-ヶー]{2,}|[A-Za-z0-9_+-]{2,}/g) ?? [];
  const stopWords = new Set([
    'について',
    '具体的',
    '課題',
    '問題',
    '状況',
    '確認',
    '現在',
    '業務',
    '現場',
    '質問',
    '方法',
    '理由',
    '必要',
    '対応',
    '導入',
    '改善',
    '場合',
    'こと',
    'ため',
    'これ',
    'それ',
    'あれ',
  ]);
  return Array.from(
    new Set(matches.filter((w) => w.length >= 2 && !stopWords.has(w)))
  );
}

function isUtteranceTooVague(utterance: string): boolean {
  const clean = utterance.trim();
  if (clean.length < 9) return true;
  if (VAGUE_PATTERNS.some((re) => re.test(clean)) && clean.length < 24) {
    return true;
  }
  return false;
}

/**
 * ローカルAIサーバー未起動時でも「曖昧な質問は厳格に弾き、具体質問でパネル解放できる」
 * 決定論的オフライン体験フォールバック。
 */
export function resolveAiTurnFallback(
  state: HearingSessionState,
  utterance: string,
  scenario: CaseScenario,
  targetSpeakerId?: string
): HearingTurnOutcome {
  const fallbackSpeakerId =
    targetSpeakerId ||
    state.activeSpeakerId ||
    scenario.characters[0]?.id ||
    '';
  const clean = utterance.trim();

  if (isUtteranceTooVague(clean)) {
    return sanitizeAiTurnResponse(
      {
        speakerId: fallbackSpeakerId,
        dialogue:
          'すみません、少しざっくりしすぎていて何からお答えすればよいか迷ってしまいます……。どの業務やデータ、あるいは制約の話を確認されたいのでしょうか？',
        expression: 'guarded',
        trustDelta: -5,
        feedbackTag: 'miss',
        cutInText: '質問が曖昧…！',
        panelUpdates: [],
        coachingFeedback:
          '丸投げ・漠然とした質問では、現場は「どこから話せばいいか分からない」と警戒してしまいます。対象・数値・業務手順・制約のいずれか1点に絞って問いかけましょう。',
        goodPoints: [],
        missingPoints: [
          '何の業務・どのデータ・誰の判断について聞いているのか対象を特定する',
          '「件数・時間・予算・期限・セキュリティ制約」など具体的な切り口を1つ添える',
        ],
        strictnessNote:
          '曖昧な質問をAI側で勝手に補完せず、実戦同様に聞き返しました。',
      },
      state,
      scenario,
      clean,
      fallbackSpeakerId,
      { source: 'offline', engine: 'offline-strict-fallback' }
    );
  }

  const utteranceLower = clean.toLowerCase();
  const candidates: Array<{
    panel: RequirementPanel;
    score: number;
    currentState: PanelRevealState;
  }> = [];

  for (const panel of scenario.panels) {
    const currentState = state.panelStates[panel.id] ?? 'locked';
    if (currentState === 'unlocked') continue;

    const corpus = [
      panel.title,
      panel.fogTitle,
      panel.summary,
      panel.aiCriteria.discoveryCriteria,
      panel.aiCriteria.hintCriteria,
      ...(panel.aiCriteria.sampleGoodQuestions ?? []),
    ].join(' ');

    const keywords = extractKeywords(corpus);
    let score = 0;
    for (const kw of keywords) {
      if (utteranceLower.includes(kw.toLowerCase())) {
        score += kw.length >= 3 ? 2 : 1;
      }
    }
    if (score > 0) {
      candidates.push({ panel, score, currentState });
    }
  }

  candidates.sort((a, b) => b.score - a.score);
  const top = candidates[0];

  if (top && (top.score >= 4 || (top.currentState === 'hinted' && top.score >= 2))) {
    const isLandmine = top.panel.severity === 'critical_landmine';
    return sanitizeAiTurnResponse(
      {
        speakerId: fallbackSpeakerId,
        dialogue: `そこに気づかれましたか……実はまさにその点がネックでして、「${top.panel.summary}」という実情があるんです。事前には言い出しにくかったのですが、お話しできてよかったです。`,
        expression: isLandmine ? 'sweating' : 'impressed',
        trustDelta: isLandmine ? 10 : 8,
        feedbackTag: isLandmine ? 'landmine_hit' : 'critical',
        cutInText: isLandmine ? '地雷を暴いた！' : '核心を突いた！',
        panelUpdates: [
          {
            panelId: top.panel.id,
            nextState: 'unlocked',
            evidenceQuote: top.panel.summary,
            confidence: 0.85,
          },
        ],
        coachingFeedback:
          '具体的な論点に踏み込んだことで、クライアントから隠れた事実と根拠を引き出せました！この調子で残りの制約や成功指標も押さえましょう。',
        goodPoints: [
          '漠然と聞かず、現場の具体的な論点に狙いを定めて質問できた',
        ],
        missingPoints: [
          '引き出した事実が他の部署・制約・予算にどう影響するか連鎖して確認する',
        ],
      },
      state,
      scenario,
      clean,
      fallbackSpeakerId,
      { source: 'offline', engine: 'offline-strict-fallback' }
    );
  }

  if (top && top.score >= 2 && top.currentState === 'locked') {
    return sanitizeAiTurnResponse(
      {
        speakerId: fallbackSpeakerId,
        dialogue: `あ、その周辺は少し引っかかっているところがありまして……ただ、もう少し具体的な条件や運用面を整理してお伝えした方がよさそうです。どのあたりを詳しく知りたいですか？`,
        expression: 'neutral',
        trustDelta: 3,
        feedbackTag: 'partial',
        cutInText: '手がかりを掴んだ！',
        panelUpdates: [
          {
            panelId: top.panel.id,
            nextState: 'hinted',
            evidenceQuote: top.panel.hintText,
            confidence: 0.65,
          },
        ],
        coachingFeedback:
          '良い方向性に当たりがつきました！あと一歩、具体的な数値・運用フロー・制約条件まで踏み込んで問い直すと要件を確定できます。',
        goodPoints: ['重要な論点の周辺にアプローチできた'],
        missingPoints: [
          '見えた手がかりに対して「具体的にどうなっているか・制約は何か」をもう1段深掘りする',
        ],
      },
      state,
      scenario,
      clean,
      fallbackSpeakerId,
      { source: 'offline', engine: 'offline-strict-fallback' }
    );
  }

  return sanitizeAiTurnResponse(
    {
      speakerId: fallbackSpeakerId,
      dialogue:
        'なるほど、そういう見方もありますね。ただ今回の件で一番困っている核心とは少しズレているかもしれません。事前資料や最初の相談内容も踏まえて、別の角度から聞いていただけますか？',
      expression: 'neutral',
      trustDelta: -2,
      feedbackTag: 'miss',
      panelUpdates: [],
      coachingFeedback:
        '今回の案件の核心論点と少し噛み合いませんでした。左の事前資料やクライアントの初期発言にある違和感ワードを起点に、具体的な問いを立ててみましょう。',
      goodPoints: ['具体的に質問しようとする姿勢は良い'],
      missingPoints: [
        '事前資料の制約・数値・現場の困りごとに紐づけて質問を絞る',
      ],
    },
    state,
    scenario,
    clean,
    fallbackSpeakerId,
    { source: 'offline', engine: 'offline-strict-fallback' }
  );
}

export async function checkAiServerHealth(): Promise<AiServerHealth> {
  if (typeof fetch === 'undefined') {
    return { online: false };
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 2500);
  try {
    const res = await fetch('/api/ai-hearing/health', {
      method: 'GET',
      signal: controller.signal,
    });
    if (!res.ok) return { online: false };
    const data = (await res.json()) as {
      ok?: boolean;
      engine?: string;
      claudeAvailable?: boolean;
      codexAvailable?: boolean;
    };
    return {
      online: Boolean(data.ok),
      engine: data.engine,
      claudeAvailable: data.claudeAvailable,
      codexAvailable: data.codexAvailable,
    };
  } catch {
    return { online: false };
  } finally {
    clearTimeout(timer);
  }
}

export const aiHearingEngine: HearingEngineAdapter = {
  mode: 'ai_voice',

  async resolveTurn(
    state: HearingSessionState,
    input: HearingInput,
    scenario: CaseScenario,
    _cardsById: Record<string, SkillCard>
  ): Promise<HearingTurnOutcome> {
    if (input.mode === 'card') {
      throw new Error('aiHearingEngine does not accept card mode input.');
    }

    const utterance =
      input.mode === 'voice' ? input.transcript.trim() : input.text.trim();
    const targetSpeakerId =
      input.targetSpeakerId ||
      state.activeSpeakerId ||
      scenario.characters[0]?.id ||
      '';

    if (!utterance) {
      return resolveAiTurnFallback(state, '', scenario, targetSpeakerId);
    }

    const initialStatementText = scenario.statements
      .filter((s) => s.initiallyVisible)
      .map((s) => {
        const speaker = scenario.characters.find((c) => c.id === s.speakerId);
        return `${speaker?.name ?? s.speakerId}: 「${s.text}」`;
      })
      .join('\n');

    if (typeof fetch !== 'undefined') {
      try {
        const res = await fetch('/api/ai-hearing/turn', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            utterance,
            inputMode: input.mode,
            targetSpeakerId,
            scenario: {
              id: scenario.id,
              brief: scenario.brief,
              characters: scenario.characters,
              panels: scenario.panels.map((p) => ({
                id: p.id,
                code: p.code,
                category: p.category,
                severity: p.severity,
                title: p.title,
                summary: p.summary,
                aiCriteria: p.aiCriteria,
              })),
              initialStatementText,
            },
            state: {
              turn: state.turn,
              remainingAp: state.remainingAp,
              maxAp: state.maxAp,
              trust: state.trust,
              maxTrust: state.maxTrust,
              panelStates: state.panelStates,
              activeSpeakerId: state.activeSpeakerId,
              logs: state.logs.slice(-8).map((l) => ({
                turn: l.turn,
                playerQuestion: l.playerQuestion,
                actionLabel: l.actionLabel,
                speakerId: l.speakerId,
                dialogue: l.dialogue,
                trustDelta: l.trustDelta,
              })),
            },
          }),
        });

        if (res.ok) {
          const payload = (await res.json()) as {
            ok?: boolean;
            engine?: string;
            latencyMs?: number;
            result?: RawAiTurnResult;
          };
          if (payload.ok && payload.result) {
            return sanitizeAiTurnResponse(
              payload.result,
              state,
              scenario,
              utterance,
              targetSpeakerId,
              {
                source: 'llm',
                engine: payload.engine,
                latencyMs: payload.latencyMs,
              }
            );
          }
        }
      } catch {
        // ローカルAIサーバー未起動時は安全にオフライン体験フォールバックへ
      }
    }

    return resolveAiTurnFallback(state, utterance, scenario, targetSpeakerId);
  },
};
