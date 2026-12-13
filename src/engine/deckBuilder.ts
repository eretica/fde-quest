import type { CardCategory, SkillCard } from '@/types';

/** 解放済みカードからカテゴリ均等・案件特化優先でデッキを編成する */
export function buildBalancedDeckFromCards(
  available: SkillCard[],
  deckCapacity: number
): string[] {
  if (available.length <= deckCapacity) {
    return available.map((c) => c.id);
  }

  const categories: CardCategory[] = [
    'probe',
    'tech_constraint',
    'rapport_struct',
    'hypothesis',
  ];
  const selected: string[] = [];
  const selectedSet = new Set<string>();

  // 案件特化カード＆高レベルカードを優先しつつカテゴリ均等に選出
  const byCategory = new Map<CardCategory, SkillCard[]>();
  for (const cat of categories) {
    const list = available
      .filter((c) => c.category === cat)
      .sort((a, b) => {
        const scopeDiff =
          (b.scope === 'case' ? 1 : 0) - (a.scope === 'case' ? 1 : 0);
        if (scopeDiff !== 0) return scopeDiff;
        if (b.unlockLevel !== a.unlockLevel) return b.unlockLevel - a.unlockLevel;
        return a.apCost - b.apCost;
      });
    byCategory.set(cat, list);
  }

  let added = true;
  while (selected.length < deckCapacity && added) {
    added = false;
    for (const cat of categories) {
      if (selected.length >= deckCapacity) break;
      const list = byCategory.get(cat) ?? [];
      const nextCard = list.find((c) => !selectedSet.has(c.id));
      if (nextCard) {
        selected.push(nextCard.id);
        selectedSet.add(nextCard.id);
        added = true;
      }
    }
  }

  return selected;
}
