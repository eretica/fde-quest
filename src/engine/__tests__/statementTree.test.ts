import { describe, expect, it } from 'vitest';
import { SCENARIOS } from '@/data';
import { buildStatementTree, resolveStatementParents } from '@/engine';

describe('buildStatementTree（追加証言の親子グルーピング）', () => {
  it('全案件で全発言が1回ずつ出力され、子は親の直後の部分木に入る', () => {
    expect(SCENARIOS.length).toBeGreaterThanOrEqual(8);
    for (const sc of SCENARIOS) {
      const allIds = sc.statements.map((s) => s.id);
      const nodes = buildStatementTree(sc, allIds);
      expect(nodes.map((n) => n.statement.id).sort()).toEqual([...allIds].sort());
      const parents = resolveStatementParents(sc);
      nodes.forEach((n, i) => {
        if (n.depth === 0) {
          expect(n.parentId).toBeNull();
          return;
        }
        expect(parents[n.statement.id]).toContain(n.parentId);
        // 直前の兄弟/祖先チェーンに親が存在し、間にルートが挟まらない
        let k = i - 1;
        while (k >= 0 && nodes[k]!.statement.id !== n.parentId) {
          expect(nodes[k]!.depth).toBeGreaterThan(0);
          k--;
        }
        expect(k).toBeGreaterThanOrEqual(0);
        expect(nodes[k]!.depth).toBe(n.depth - 1);
      });
    }
  });

  it('親が未表示の追加証言はルート扱い、優先IDのルートは先頭へ', () => {
    const sc = SCENARIOS.find((s) =>
      s.statements.some((st) => resolveStatementParents(s)[st.id])
    )!;
    const parents = resolveStatementParents(sc);
    const childId = Object.keys(parents)[0]!;
    const nodes = buildStatementTree(sc, [childId]);
    expect(nodes).toHaveLength(1);
    expect(nodes[0]!.depth).toBe(0);

    const first = sc.statements.find((s) => s.id !== childId && !parents[childId]!.includes(s.id))!;
    const withPriority = buildStatementTree(sc, [first.id, childId], [childId]);
    expect(withPriority[0]!.statement.id).toBe(childId);
  });
});
