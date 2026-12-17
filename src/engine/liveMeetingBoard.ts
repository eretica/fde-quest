/**
 * 『AIライブ商談ルーム』確認項目ホワイトボード（ADR-0020）
 *
 * FDEが必ず探る6枠に、開示済みの事実と霧カード（未取得）を並べる。状態は状態ログから毎回導出する（決定論）。
 */
import type {
  LiveBoardSlotId,
  LiveBoardSlotStatus,
  LiveBoardSlotSummary,
  LiveMeetingScenario,
  LiveMeetingState,
  MeetingFact,
} from '@/types';

export interface LiveBoardSlotDef {
  id: LiveBoardSlotId;
  label: string;
  /** 未取得のときに出す「確認の観点」（答えは書かない） */
  hint: string;
}

/** 6枠（順番は画面の並び順） */
export const LIVE_BOARD_SLOTS: readonly LiveBoardSlotDef[] = [
  {
    id: 'kpi',
    label: '課題・KPI',
    hint: '何が、今の値から、どこまで変われば成功か。その数字は記録か体感か',
  },
  {
    id: 'success_criteria',
    label: '成功・中止基準',
    hint: 'どこまでの誤りなら許せるか。精度が良くても使えない条件は何か',
  },
  {
    id: 'scope_budget',
    label: '期限・範囲・予算',
    hint: '期日とその理由、今回は対象外にするもの、予算を決めるのは誰か',
  },
  {
    id: 'data_access',
    label: 'データ所在・権限',
    hint: '元データはどこにあり、誰が更新し、どこまで使ってよいか',
  },
  {
    id: 'approval',
    label: '審査・決裁者',
    hint: '導入までに必要な審査と、最後に決める人は誰か',
  },
  {
    id: 'operation',
    label: '運用主体・本番移行',
    hint: 'PoCの後に誰が使い続け、変更があったとき誰が直すか',
  },
];

export const LIVE_BOARD_STATUS_LABEL: Record<LiveBoardSlotStatus, string> = {
  unconfirmed: '未確認',
  testimony: '証言あり',
  verified: '裏取り済み',
};

/** 事実が裏取り済みか（開示済みであることが前提） */
function isFactVerified(
  fact: MeetingFact,
  revealed: ReadonlySet<string>,
  cited: ReadonlySet<string>
): boolean {
  if (!revealed.has(fact.id)) return false;
  if (fact.basis === 'record') return true;
  const by = fact.corroboratedBy;
  if (!by) return false;
  return (
    (by.factIds ?? []).some((id) => revealed.has(id)) ||
    (by.lineIds ?? []).some((id) => cited.has(id))
  );
}

/** 裏取り済みの事実ID（シナリオの並び順） */
export function getVerifiedFactIds(
  state: Pick<LiveMeetingState, 'revealedFactIds' | 'citedLineIds'>,
  scenario: LiveMeetingScenario
): string[] {
  const revealed = new Set(state.revealedFactIds);
  const cited = new Set(state.citedLineIds ?? []);
  return scenario.facts.filter((f) => isFactVerified(f, revealed, cited)).map((f) => f.id);
}

/** 裏取りの対象になる事実（証言のみで、裏付けの手段が用意されているもの） */
export function getVerifiableFacts(scenario: LiveMeetingScenario): MeetingFact[] {
  return scenario.facts.filter(
    (f) =>
      f.basis !== 'record' &&
      ((f.corroboratedBy?.factIds?.length ?? 0) > 0 || (f.corroboratedBy?.lineIds?.length ?? 0) > 0)
  );
}

export type LiveBoardFactEvidence = 'fog' | 'estimate' | 'testimony' | 'verified';

export interface LiveBoardFactView {
  fact: MeetingFact;
  revealed: boolean;
  evidence: LiveBoardFactEvidence;
}

export interface LiveBoardSlotView {
  def: LiveBoardSlotDef;
  hint: string;
  goal: boolean;
  status: LiveBoardSlotStatus;
  facts: LiveBoardFactView[];
}

/** ホワイトボードの表示データ（枠→事実。未取得は霧のまま枠内に残す） */
export function buildLiveBoard(
  state: Pick<LiveMeetingState, 'revealedFactIds' | 'citedLineIds'>,
  scenario: LiveMeetingScenario
): LiveBoardSlotView[] {
  const revealed = new Set(state.revealedFactIds);
  const verified = new Set(getVerifiedFactIds(state, scenario));
  const goals = new Set(scenario.stage.goalSlotIds);
  return LIVE_BOARD_SLOTS.map((def) => {
    const facts: LiveBoardFactView[] = scenario.facts
      .filter((f) => f.slot === def.id)
      .map((fact) => {
        const isRevealed = revealed.has(fact.id);
        const evidence: LiveBoardFactEvidence = !isRevealed
          ? 'fog'
          : verified.has(fact.id)
            ? 'verified'
            : fact.estimate
              ? 'estimate'
              : 'testimony';
        return { fact, revealed: isRevealed, evidence };
      });
    const status: LiveBoardSlotStatus = facts.some((f) => f.evidence === 'verified')
      ? 'verified'
      : facts.some((f) => f.revealed)
        ? 'testimony'
        : 'unconfirmed';
    return {
      def,
      hint: scenario.boardHints?.[def.id] ?? def.hint,
      goal: goals.has(def.id),
      status,
      facts,
    };
  });
}

export function summarizeLiveBoard(
  state: Pick<LiveMeetingState, 'revealedFactIds' | 'citedLineIds'>,
  scenario: LiveMeetingScenario
): LiveBoardSlotSummary[] {
  return buildLiveBoard(state, scenario).map((s) => ({
    slotId: s.def.id,
    label: s.def.label,
    status: s.status,
    goal: s.goal,
  }));
}
