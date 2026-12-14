import type { CaseScenario, ClientStatement, TargetCardReaction } from '@/types';

export interface StatementTreeNode {
  statement: ClientStatement;
  /** 0 = ルート発言 / 1 = 追加証言 / 2以上 = さらに深い追加証言 */
  depth: number;
  /** 解放元の親発言ID（ルート扱いなら null） */
  parentId: string | null;
}

function collectReactions(
  target: ClientStatement['targets'][number]
): TargetCardReaction[] {
  return [
    ...Object.values(target.reactions),
    ...Object.values(target.chainReactions ?? {}),
    ...Object.values(target.unsafeReactions ?? {}),
  ];
}

/** 各追加証言ID → それを unlockStatementIds で解放する親発言ID一覧（シナリオ順）を決定論的に解決する */
export function resolveStatementParents(
  scenario: Pick<CaseScenario, 'statements'>
): Record<string, string[]> {
  const parents: Record<string, string[]> = {};
  for (const parent of scenario.statements) {
    for (const target of parent.targets) {
      for (const reaction of collectReactions(target)) {
        for (const childId of reaction.unlockStatementIds ?? []) {
          if (childId === parent.id) continue;
          const list = (parents[childId] ??= []);
          if (!list.includes(parent.id)) list.push(parent.id);
        }
      }
    }
  }
  return parents;
}

/**
 * 表示中の発言を「親発言の直下に子（追加証言）をぶら下げた」順序へ並べる純粋関数。
 * - 親が見つからない／親が未表示の追加証言（突発イベント由来など）はルート扱い
 * - ルートは通常 scenario 順。`rootPriorityIds` に含まれるルートだけ先頭に出す
 * - 循環があっても全ての表示発言が1回だけ出力される
 */
export function buildStatementTree(
  scenario: Pick<CaseScenario, 'statements'>,
  visibleIds: readonly string[],
  rootPriorityIds: readonly string[] = []
): StatementTreeNode[] {
  const visible = new Set(visibleIds);
  const ordered = scenario.statements.filter((s) => visible.has(s.id));
  const parentsOf = resolveStatementParents(scenario);

  const parentIdFor = (id: string): string | null =>
    (parentsOf[id] ?? []).find((pid) => visible.has(pid)) ?? null;

  const childrenOf = new Map<string, ClientStatement[]>();
  const roots: ClientStatement[] = [];
  for (const st of ordered) {
    const pid = parentIdFor(st.id);
    if (pid) {
      const list = childrenOf.get(pid) ?? [];
      list.push(st);
      childrenOf.set(pid, list);
    } else {
      roots.push(st);
    }
  }

  const priority = rootPriorityIds.filter((id) => roots.some((r) => r.id === id));
  const sortedRoots = [
    ...priority.map((id) => roots.find((r) => r.id === id)!),
    ...roots.filter((r) => !priority.includes(r.id)),
  ];

  const result: StatementTreeNode[] = [];
  const placed = new Set<string>();
  const place = (st: ClientStatement, depth: number, parentId: string | null) => {
    if (placed.has(st.id)) return;
    placed.add(st.id);
    result.push({ statement: st, depth, parentId });
    for (const child of childrenOf.get(st.id) ?? []) place(child, depth + 1, st.id);
  };
  for (const root of sortedRoots) place(root, 0, null);
  // 循環参照などで取りこぼした発言はルートとして安全に表示
  for (const st of ordered) place(st, 0, null);
  return result;
}
