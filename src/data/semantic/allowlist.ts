/**
 * 意味整合検査（ADR-0013）の既知 FAIL 一覧。キーは SemanticFinding.key。
 * 登録した FAIL は ALLOWED として表示され、verify を止めない。直したら必ず削除する（残すと「古い登録」と表示される）。
 * 理由は「なぜ今は直さないか／誤検知か」を1行で書く。
 */
import type { SemanticAllowEntry } from './types';

export const SEMANTIC_ALLOWLIST: SemanticAllowEntry[] = [];
