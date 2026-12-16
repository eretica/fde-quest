import type { PanelCategory } from '@/types/scenario';

/** プレイヤー向けジャンル枠。landmine は見出しにするとネタバレなので「制約・期限」に束ねる */
export const PANEL_GENRES = [
  { id: 'metric', label: 'KPI・数字', categories: ['metric'] },
  { id: 'constraint', label: '制約・期限', categories: ['constraint', 'landmine'] },
  { id: 'stakeholder', label: '関係者', categories: ['stakeholder'] },
  { id: 'root_cause', label: '現場の実態', categories: ['root_cause'] },
  { id: 'past_failure', label: '過去の経緯', categories: ['past_failure'] },
  { id: 'breakthrough', label: '突破口', categories: ['breakthrough'] },
] as const satisfies ReadonlyArray<{
  id: string;
  label: string;
  categories: readonly PanelCategory[];
}>;

export function groupPanelsByGenre<T extends { category: PanelCategory }>(
  panels: readonly T[],
) {
  return PANEL_GENRES.map((g) => ({
    id: g.id,
    label: g.label,
    panels: panels.filter((p) => (g.categories as readonly PanelCategory[]).includes(p.category)),
  })).filter((g) => g.panels.length > 0);
}
