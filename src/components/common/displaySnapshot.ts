/**
 * 結果ダイアログ表示中の「表示用スナップショット」。
 * ストア/エンジンの状態更新は即時のまま、画面側だけが操作前の盤面を描き続け、
 * ダイアログを閉じた瞬間に最新へ切り替えて反映演出を再生する（結果のネタバレ防止）。
 */

/** 何の結果ダイアログのために凍結したか */
export type SnapshotReason =
  | 'card'
  | 'interrupt'
  | 'workOffer'
  /** 仲間集め／決裁バトルの1場面（カード・方針・再確認の演出） */
  | 'meetingScene';

export interface DisplaySnapshot<T> {
  /** 操作前の状態（描画に使う） */
  state: T;
  reason: SnapshotReason;
  /** 凍結時の案件ID（案件・フェーズが変わったら破棄する） */
  scenarioId: string;
  /** 凍結した時刻（ms） */
  frozenAt: number;
  /** 対応するダイアログが一度でも開いたのを確認したか */
  armed: boolean;
}

export interface SnapshotObservation {
  /** 凍結理由に対応するダイアログ（投擲演出・判定中を含む）が今開いているか */
  dialogOpen: boolean;
  /** ストア上の現在の案件ID（セッションが無ければ null） */
  liveScenarioId: string | null;
  /** 現在のゲームフェーズ */
  phase: string;
  /** 凍結を維持してよいフェーズ（既定: 'hearing'） */
  expectedPhase?: string;
  /** arm 後でもこの時間を超えたら最新へ追従する（未指定なら無期限＝閉じるまで維持） */
  maxHoldMs?: number;
  now: number;
}

export type SnapshotDecision = 'keep' | 'arm' | 'release';

/** 凍結したのにダイアログが開かないまま経過したら最新へ追従する（ウォッチドッグ） */
export const SNAPSHOT_ARM_TIMEOUT_MS = 2500;

/**
 * スナップショットの維持／確定（arm）／破棄を決める純粋関数。
 * - 案件が変わった・聞き込みフェーズを離れた → 破棄
 * - ダイアログが開いている → 未確定なら arm、確定済みなら維持
 * - ダイアログが閉じた（確定済み） → 破棄（＝閉じた瞬間に最新へ）
 * - 一度も開かないまま SNAPSHOT_ARM_TIMEOUT_MS 経過 → 破棄
 * - maxHoldMs 指定時、凍結から maxHoldMs 経過 → 破棄（演出タイマーが失われた場合の保険）
 */
export function decideSnapshot<T>(
  snapshot: DisplaySnapshot<T> | null,
  obs: SnapshotObservation
): SnapshotDecision {
  if (!snapshot) return 'keep';
  if (obs.phase !== (obs.expectedPhase ?? 'hearing')) return 'release';
  if (obs.liveScenarioId === null || obs.liveScenarioId !== snapshot.scenarioId) return 'release';
  if (obs.maxHoldMs !== undefined && obs.now - snapshot.frozenAt >= obs.maxHoldMs) return 'release';
  if (obs.dialogOpen) return snapshot.armed ? 'keep' : 'arm';
  if (snapshot.armed) return 'release';
  return obs.now - snapshot.frozenAt >= SNAPSHOT_ARM_TIMEOUT_MS ? 'release' : 'keep';
}

/** 描画に使う状態：凍結中ならスナップショット、それ以外は最新 */
export function resolveDisplayState<T>(live: T, snapshot: DisplaySnapshot<T> | null): T {
  return snapshot ? snapshot.state : live;
}

/** 凍結の開始。既に凍結中なら（連打・多重呼び出し）最初の操作前の状態を保つ */
export function freezeSnapshot<T>(
  current: DisplaySnapshot<T> | null,
  state: T,
  reason: SnapshotReason,
  scenarioId: string,
  now: number
): DisplaySnapshot<T> {
  if (current) return current;
  return { state, reason, scenarioId, frozenAt: now, armed: false };
}
