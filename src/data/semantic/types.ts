/**
 * 決定論の意味整合検査（ADR-0013）の共通型。
 * 検査はビルド・検証時専用で、実行時エンジン・UI からは参照しない。
 */

export type SemanticCheckId = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H';

/** FAIL=明確な矛盾 / WARN=誤検知の可能性がある指摘 / ALLOWED=allowlist に理由付きで登録済みの FAIL */
export type SemanticLevel = 'FAIL' | 'WARN' | 'ALLOWED';

export interface SemanticFinding {
  check: SemanticCheckId;
  /** 検査内の指摘種別（例: number_from_other_option） */
  code: string;
  level: SemanticLevel;
  caseId: string;
  /** allowlist 照合用の安定キー（`<check>:<code>:<caseId>:<detail>`） */
  key: string;
  /** どのデータか（例: objections[c4_obj3].successDialogue） */
  location: string;
  message: string;
  /** allowlist で ALLOWED に落とした理由 */
  allowReason?: string;
}

/** 各検査の「検査対象率」。未宣言・対象外は合格扱いにせず examined/total で示す */
export interface SemanticCoverage {
  check: SemanticCheckId;
  label: string;
  examined: number;
  total: number;
  /** 対象外にした理由（例: premiseChapters 未宣言 2件） */
  note?: string;
}

export interface SemanticCheckResult {
  findings: SemanticFinding[];
  coverage: SemanticCoverage[];
}

export interface SemanticAllowEntry {
  key: string;
  reason: string;
}

export const makeKey = (
  check: SemanticCheckId,
  code: string,
  caseId: string,
  detail: string
): string => `${check}:${code}:${caseId}:${detail}`;
