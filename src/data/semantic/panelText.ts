/** 検査で使う「パネル・提案・ブリーフの文面」の取り出し（検査専用） */
import type { CaseScenario, ProposalOptionCard } from '@/types';

/** パネルの確定内容（タイトル・要約・提案用抜粋・輪郭） */
export function panelFactText(scenario: CaseScenario, panelId: string): string {
  const p = scenario.panels.find((x) => x.id === panelId);
  if (!p) return '';
  return [p.title, p.summary, p.proposalExcerpt, p.hintText].join('\n');
}

/** パネルを開く聞き込みの台詞（そのパネルを対象にした反応・追加解放の反応） */
export function panelHeardText(scenario: CaseScenario, panelId: string): string {
  const parts: string[] = [];
  for (const st of scenario.statements) {
    for (const t of st.targets) {
      const maps = [t.reactions, t.chainReactions ?? {}, t.unsafeReactions ?? {}];
      for (const m of maps) {
        for (const r of Object.values(m)) {
          const touches =
            (t.panelId === panelId && r.revealTo) ||
            (r.additionalPanelUpdates ?? []).some((u) => u.panelId === panelId);
          if (touches) parts.push(r.dialogue);
        }
      }
    }
  }
  return parts.join('\n');
}

/** パネルの文面＋聞き込みで聞ける台詞 */
export function panelAllText(scenario: CaseScenario, panelId: string): string {
  return `${panelFactText(scenario, panelId)}\n${panelHeardText(scenario, panelId)}`;
}

/** 提案カードの文面（タイトル・中身・魅力・前提・ラベル・根拠バッジ） */
export function optionText(o: ProposalOptionCard): string {
  return [o.title, o.summary, o.merit, o.assumption, o.tagline, o.evidenceBadge].filter(Boolean).join('\n');
}

/** 商談前から全員が知っている文面（依頼メール・予算/期限ヒント・事前共有資料） */
export function briefText(scenario: CaseScenario): string {
  const b = scenario.brief;
  return [
    b.emailSubject,
    b.emailBody,
    b.budgetHint,
    b.deadlineHint,
    b.meetingGoal,
    ...(b.preSharedMaterials ?? []).flatMap((m) => [m.title, m.summary, ...m.bullets]),
  ].join('\n');
}
