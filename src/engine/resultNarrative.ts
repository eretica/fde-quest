/**
 * 決裁リザルトの文言（純粋ロジック）。
 * 決裁の種別 × ランク × 危険な方針の帰結（炎上／軽減／回避）× 予備の1手 × つまずきの有無から、
 * スタンプ・称号・「つまずき」欄・決着ラベルを一貫した言葉で組み立てる。
 * 画面（ExecutiveResultScreen / NemawashiScreen）はここで決めた文言をそのまま出すだけにする。
 */
import type {
  CaseScenario,
  MeetingAgreement,
  NemawashiDecision,
  NemawashiRank,
  NemawashiSessionState,
  RiskAftermathView,
  RiskRecheckChoiceId,
  RiskRecheckOutcome,
} from '@/types';
import type { StumblePoint } from './debriefAnalyzer';

/** 危険な方針の帰結のうち、もっとも重いもの（炎上 > 軽減 > 回避）。再確認がなければ none */
export type RiskResultKind = RiskRecheckOutcome | 'none';

const RISK_WEIGHT: Record<RiskRecheckOutcome, number> = { burned: 3, mitigated: 2, avoided: 1 };

export function worstRiskOutcome(views: ReadonlyArray<{ outcome: RiskRecheckOutcome }> | undefined): RiskResultKind {
  let worst: RiskResultKind = 'none';
  for (const v of views ?? []) {
    if (worst === 'none' || RISK_WEIGHT[v.outcome] > RISK_WEIGHT[worst]) worst = v.outcome;
  }
  return worst;
}

/**
 * 再確認の決着ラベル。選んだ答え方と帰結の両方に合わせる
 * （「立ち止まる」を選んで気づけなかったのに「押し通した」とは言わない）。
 */
export function riskRecheckLabel(rr: { choiceId: RiskRecheckChoiceId; outcome: RiskRecheckOutcome }): string {
  if (rr.outcome === 'avoided') return rr.choiceId === 'defer' ? '未確認のため延期を申し出た' : '立ち止まって取り下げ';
  if (rr.outcome === 'mitigated') return '条件付きで着手';
  if (rr.choiceId === 'force') return '未確認のまま強行した';
  if (rr.choiceId === 'pause') return '立ち止まったが気づけなかった';
  if (rr.choiceId === 'conditions') return '条件を付けたが的外れだった';
  return '押し通した';
}

export interface ResultNarrativeInput {
  decision: NemawashiDecision;
  rank: NemawashiRank | string;
  riskAftermaths?: ReadonlyArray<RiskAftermathView>;
}

export interface ResultNarrative {
  risk: RiskResultKind;
  /** スタンプの文字（例: 🟡 追加調査 / 🔥 凍結） */
  stampLabel: string;
  /** スタンプの直前に決裁者が言う一言（話者名・鉤括弧なし） */
  stampComment: string;
  /** 称号 */
  rankLabel: string;
  rankComment: string;
  /** ハンコ下の一言（炎上時のみ上書き。それ以外は undefined で演出側の既定文を使う） */
  verdict?: string;
}

const DEFAULT_STAMP: Record<NemawashiDecision, { label: string; comment: string }> = {
  approved: { label: '🎉 承認', comment: '筋が通っている。この内容で進めてくれ。' },
  limited_pilot: { label: '🟢 限定検証', comment: 'まずは範囲を絞って検証しよう。結果を見て判断する。' },
  investigation: { label: '🟡 追加調査', comment: '未確認の点を先に調べてくれ。結果次第で決める。' },
  hold: { label: '🔴 保留', comment: '今回は保留だ。根拠を固めて出直してくれ。' },
};

export const BURNED_STAMP_LABEL = '🔥 凍結';
export const BURNED_EXEC_COMMENT =
  '……結局、あの方針で炎上した。計画は凍結だ。何を確かめ損ねたのか、洗い出してから出直してくれ。';

const RANK_TITLES: Record<string, { label: string; comment: string }> = {
  S: { label: '伝説の現場FDE！', comment: '現場も決裁者も動かした、お手本のような根回しと提案でした！' },
  A: { label: '頼れるエースFDE！', comment: '重要論点を的確に押さえ、プロジェクトを安全圏へ導きました！' },
  B: { label: '堅実な現場推進！', comment: '案件は着地できたが、まだ掘り下げられる余地が残っています。' },
};

function burnedMonths(views: ReadonlyArray<RiskAftermathView> | undefined): number | undefined {
  return views?.find((v) => v.outcome === 'burned')?.monthsLater;
}

export function buildResultNarrative(input: ResultNarrativeInput): ResultNarrative {
  const { decision, rank } = input;
  const risk = worstRiskOutcome(input.riskAftermaths);
  const stamp = DEFAULT_STAMP[decision];

  if (risk === 'burned') {
    const months = burnedMonths(input.riskAftermaths);
    const burnedView = input.riskAftermaths?.find((v) => v.outcome === 'burned');
    const pushed = burnedView?.choiceId === 'proceed' ? '押し通した方針' : '着手した方針';
    return {
      risk,
      stampLabel: BURNED_STAMP_LABEL,
      stampComment: BURNED_EXEC_COMMENT,
      rankLabel: '🔥 計画凍結',
      rankComment:
        rank === 'F'
          ? `${pushed}が${months ? `${months}ヶ月後に` : ''}炎上し、計画は凍結。何を確かめ損ねたかを洗い出して、もう一度決裁に挑もう。`
          : `${pushed}が${months ? `${months}ヶ月後に` : ''}炎上し、計画は凍結。根回しやほかの論点で積んだ点は残ったが、炎上させた結果はランクC止まり。何を確かめ損ねたかを洗い出して、もう一度決裁に挑もう。`,
      verdict: `🔥 ${months ? `${months}ヶ月後、` : ''}${pushed}が炎上 — 計画は凍結`,
    };
  }

  // 保留は「なぜ保留か」を優先する（回避・軽減していても、ほかの懸念が通らなければ保留）
  if (decision === 'hold') {
    return {
      risk,
      stampLabel: stamp.label,
      stampComment: stamp.comment,
      rankLabel: '今回は保留…',
      rankComment:
        rank === 'F'
          ? '根拠も味方も足りず保留。手痛い洗礼だが、足りなかったピースを埋めればもう一度決裁に挑める。'
          : '根拠が足りず保留。足りなかったピースを埋めて、もう一度決裁に挑もう。',
    };
  }

  if (risk === 'avoided') {
    return {
      risk,
      stampLabel: stamp.label,
      stampComment: '危うい方針に気づいて取り下げたのは正しい判断だ。確かめ直してから、もう一度持ってきてくれ。',
      rankLabel: '🛑 踏みとどまった判断',
      rankComment:
        '危険な方針に気づいて取り下げ、炎上は防いだ。ただ一度出した方針は撤回扱いで、決裁は追加調査止まり。最初から別の進め方を選べれば、もう一段上へ届く。',
    };
  }

  if (risk === 'mitigated') {
    return {
      risk,
      stampLabel: stamp.label,
      stampComment: '歯止めが効いて、被害は試行の範囲で収まった。だが方針は見直しだ。組み直して出直してくれ。',
      rankLabel: '🧯 小火で食い止めた',
      rankComment:
        '歯止めの条件で被害は試行の範囲に収まったが、方針そのものは見直しに。危うさが見えた方針は、条件で補うより取り下げて組み直そう。',
    };
  }

  const fixed = RANK_TITLES[rank];
  if (fixed) return { risk, stampLabel: stamp.label, stampComment: stamp.comment, ...pick(fixed) };

  if (decision === 'investigation') {
    return {
      risk,
      stampLabel: stamp.label,
      stampComment: stamp.comment,
      rankLabel: rank === 'F' ? '追加調査止まり…' : '条件付きの前進',
      rankComment:
        rank === 'F'
          ? '根拠も味方もないまま決裁に臨み、追加調査止まり。聞き込みで根拠を集め、味方を作ってから挑み直そう。'
          : '追加調査止まり。未確認の論点を詰めて、もう一度決裁に挑もう。',
    };
  }
  // 限定検証・承認でも、根拠の発掘が足りなければ C（教材修了にしない）
  return {
    risk,
    stampLabel: stamp.label,
    stampComment: stamp.comment,
    rankLabel: decision === 'approved' ? '承認、ただし根拠は手薄' : '限定検証で前進',
    rankComment:
      decision === 'approved'
        ? '承認は得たが、決め手になる根拠の発掘が足りなかった。聞き込みで重要な論点を確定させてから臨めば、評価は一段上がる。'
        : '範囲を絞った検証で前進。ただ根拠の発掘が足りず、教材修了には届かなかった。聞き込みで重要な論点を確定させよう。',
  };
}

const pick = (m: { label: string; comment: string }) => ({ rankLabel: m.label, rankComment: m.comment });

/** つまずきが1件もないときの一言。炎上・回避・軽減やS/A以外で「ミスなし」とは言わない */
export function noStumbleMessage(input: ResultNarrativeInput): string {
  const risk = worstRiskOutcome(input.riskAftermaths);
  if (risk === 'none' && (input.rank === 'S' || input.rank === 'A')) {
    return '大きなミスや取りこぼしなし！精度の高いヒアリングと決裁でした。';
  }
  return 'ターン単位のつまずきは記録されていません。上の「足りなかったピース」と決裁の振り返りが、もう一段上への鍵です。';
}

/** 「💡 より良い一手」の既定文（ほかに振り返る論点がないとき）。予備の1手を使っていない・満点のときに「温存」とは言わない */
export function defaultBetterMove(opts: { usedSpareAction: boolean; perfect: boolean; missCount?: number }): string {
  // 外れ（懸念に刺さらないカード）があれば「文句なし」とは言わない
  if ((opts.missCount ?? 0) > 0) {
    return `決着はついたが、仲間集めで懸念に刺さらないカードを${opts.missCount}回出した。次は相手の懸念の言葉（下線）とカードの「言えること」が噛み合うかを確かめてから出し、外れなしで同じ決着を狙う。`;
  }
  if (opts.perfect && !opts.usedSpareAction) {
    return '文句なしの決着。次は別の案件で、同じ順番（聞き込みで根拠を確定→味方を作る→根拠を添えて決裁）を再現しよう。';
  }
  if (opts.usedSpareAction) {
    return '次は予備の1手を使わずに同じ評価を狙い、想定外の反論に備えた判断の余白を残す。';
  }
  return '次は「まだ埋まっていないピース」を根拠として添え、すべての懸念で完全突破を狙う。';
}

const THEME_LABEL: Record<string, string> = { investment: '投資', execution: '実行', governance: '統制' };
const SCOPE_LABEL: Record<string, string> = { limited_pilot: '限定検証', investigation: '追加調査' };

const quote = (t: string) => (t.includes('「') ? `『${t}』` : `「${t}」`);

/**
 * 決裁（と仲間集め）のつまずき。聞き込みのつまずき（buildDebriefReport）だけだと、
 * 決裁で炎上・条件付き決着になっても「大きなミスなし」と出てしまうため、決裁側の決着もつまずきとして並べる。
 * 条件付き決着は「確定済みだが出せなかった根拠」と「聞き込みで確定できていなかった根拠」を言い分ける。
 */
export function buildMeetingStumbles(
  state: NemawashiSessionState,
  scenario: CaseScenario,
  opts: { decision: NemawashiDecision; missCount?: number; missPenalty?: number }
): StumblePoint[] {
  const config = scenario.nemawashi;
  if (!config) return [];
  const panels = new Map(scenario.panels.map((p) => [p.id, p]));
  const shownTitle = (id: string) => config.cardFaces[id]?.headline ?? panels.get(id)?.title ?? id;
  const fogTitle = (id: string) => panels.get(id)?.fogTitle || panels.get(id)?.title || id;
  const out: StumblePoint[] = [];
  const results = [...state.executiveResults].sort((a, b) => {
    const oa = config.executiveQuestions.find((q) => q.id === a.questionId)?.order ?? 0;
    const ob = config.executiveQuestions.find((q) => q.id === b.questionId)?.order ?? 0;
    return oa - ob;
  });
  for (const r of results) {
    const q = config.executiveQuestions.find((x) => x.id === r.questionId);
    const label = q ? `決裁 第${q.order}問（${THEME_LABEL[q.theme] ?? ''}）` : '決裁';
    const policy = q?.policies.find((p) => p.id === r.policyId);
    const policyText = policy ? quote(policy.label) : '';
    const rr = r.riskRecheck;
    if (rr) {
      const held = rr.heldEvidencePanelIds.map((id) => quote(shownTitle(id))).join('');
      const missing = rr.safeguardPanelIds
        .filter((id) => !rr.heldEvidencePanelIds.includes(id))
        .map((id) => quote(fogTitle(id)))
        .join('');
      const tag = riskRecheckLabel(rr);
      if (rr.outcome === 'burned') {
        const what =
          rr.choiceId === 'proceed'
            ? `決裁者の念押しに「このまま進める」と答え、${held ? `聞けていた${held}と照らし合わせずに` : '確かめないまま'}押し切った。${rr.monthsLater}ヶ月後に炎上し、計画は凍結。`
            : rr.choiceId === 'pause'
              ? `立ち止まって手元の証言と照らし合わせたが、危うさを示す話${missing ? `（${missing}）` : ''}を聞き込みで掘り下げていなかったため、気づけないまま着手した。${rr.monthsLater}ヶ月後に炎上し、計画は凍結。`
              : `歯止めの条件を付けたが、何を見張ればよいかを示す話${missing ? `（${missing}）` : ''}を聞き込みで掘り下げていなかったため、条件は的外れだった。${rr.monthsLater}ヶ月後に炎上し、計画は凍結。`;
        out.push({
          kind: 'choice_suboptimal',
          headline: `${label}：危険な方針${policyText}（${tag}）`,
          whatHappened: what,
          betterMove: held
            ? `${held}は聞けていた。念押しの場では押し切らずに立ち止まり、その証言と照らし合わせて取り下げる。`
            : `聞き込みで${missing || '危うさを示す事実'}を掘り下げてから決裁へ。危険な方針は、最初から選ばないのが一番の回避策。`,
        });
      } else {
        out.push({
          kind: 'choice_suboptimal',
          headline: `${label}：危険な方針${policyText}を一度出した（${tag}）`,
          whatHappened:
            rr.outcome === 'avoided'
              ? `${held}の証言で危うさに気づき、炎上は防いだ。ただ一度出した方針は撤回扱いで、決裁は追加調査止まり。`
              : `${held}を歯止めの条件にして被害は試行の範囲に収まったが、方針そのものは見直しに。決裁は追加調査止まり。`,
          betterMove: '証言から危うさが見えていたなら、最初から別の進め方を選ぶ。',
        });
      }
      continue;
    }
    if (r.policyId === 'talk_closed') {
      // ADR-0019: 論点のずれが続いて打ち切った懸念
      out.push({
        kind: 'choice_suboptimal',
        headline: `${label}：論点のずれが続き、話し合いが打ち切られた`,
        whatHappened: r.dialogue,
        betterMove: '懸念の言葉を読み直し、それに答える事実カードを選んでから出す。',
      });
      continue;
    }
    if (r.policyId === 'unanswered') {
      out.push({
        kind: 'choice_suboptimal',
        headline: `${label}：切り返せないまま決裁に入った`,
        whatHappened: r.dialogue,
        betterMove: r.coaching,
      });
      continue;
    }
    if (r.grade === 'fail') {
      out.push({
        kind: 'choice_suboptimal',
        headline: `${label}：方針${policyText}が通らなかった`,
        whatHappened: r.dialogue,
        betterMove: r.coaching,
      });
      continue;
    }
    const narrowScope = r.scopeKind !== 'full_launch' ? SCOPE_LABEL[r.scopeKind] : undefined;
    if (r.grade === 'conditional_pass' || narrowScope) {
      const heldIds = r.missingPanelIds.filter((id) => state.panelStates[id] === 'unlocked');
      const unheardIds = r.missingPanelIds.filter((id) => state.panelStates[id] !== 'unlocked');
      const parts: string[] = [];
      if (heldIds.length > 0) parts.push(`確定済みだが出せなかった根拠：${heldIds.map((id) => quote(shownTitle(id))).join('')}`);
      if (unheardIds.length > 0) parts.push(`聞き込みで確定できていなかった根拠：${unheardIds.map((id) => quote(fogTitle(id))).join('')}`);
      if (parts.length === 0 && narrowScope) parts.push(`選んだ進め方${policyText}が、はじめから${narrowScope}の範囲だった。`);
      if (parts.length === 0) parts.push('根拠はそろっていたが、相手の懸念に対して条件付きの着地になった。');
      out.push({
        kind: 'choice_suboptimal',
        headline: `${label}：${narrowScope && r.grade !== 'conditional_pass' ? `${narrowScope}の範囲で決着` : '条件付きで決着'}`,
        whatHappened: parts.join('／'),
        betterMove:
          heldIds.length > 0
            ? '確定済みの事実は、決裁の問いに根拠カードとして添えて出す（1問に2枚まで）。'
            : unheardIds.length > 0
              ? '聞き込みで該当する論点を確定させ、根拠カードにしてから決裁へ。'
              : r.coaching,
      });
    }
  }
  for (const s of config.stakeholders) {
    const status = state.stakeholderStates[s.id];
    if (status === 'allied') continue;
    // 実際の会話を引用する（聞き込みで解決済みの懸念を、つまずきとして蒸し返さない。ADR-0018 追補）
    const lastVisit = [...state.logs].reverse().find((l) => l.kind === 'visit' && l.targetId === s.id);
    const entry = state.stakeholderEntries?.[s.id];
    const activeStatement =
      entry?.concernVariant === 'next' && s.continuity?.nextConcern ? s.continuity.nextConcern.statement : undefined;
    if (lastVisit?.dialogue || (status === 'unvisited' || !status) && activeStatement) {
      out.push({
        kind: 'choice_suboptimal',
        headline:
          status === 'conditional'
            ? `仲間集め：${s.departmentLabel}の協力が条件付きに留まった`
            : status === 'hold'
              ? `仲間集め：${s.departmentLabel}への根回しが保留になった`
              : `仲間集め：${s.departmentLabel}に根回しできないまま決裁に臨んだ`,
        whatHappened: lastVisit?.dialogue || activeStatement || s.openingConcern,
        betterMove:
          status === 'conditional'
            ? lastVisit?.coaching || s.approaches[0]?.coachingOnConditional || `${s.departmentLabel}の協力条件を詰め直す。`
            : lastVisit?.coaching || `${s.departmentLabel}の懸念に答える根拠をヒアリングで押さえて臨む。`,
      });
      continue;
    }
    out.push({
      kind: 'choice_suboptimal',
      headline:
        status === 'conditional'
          ? `仲間集め：${s.departmentLabel}の協力が条件付きに留まった`
          : status === 'hold'
            ? `仲間集め：${s.departmentLabel}への根回しが保留になった`
            : `仲間集め：${s.departmentLabel}に根回しできないまま決裁に臨んだ`,
      whatHappened:
        status === 'unvisited'
          ? s.openingConcern
          : status === 'conditional'
            ? s.approaches[0]?.conditionalDialogue ?? ''
            : s.approaches[0]?.holdDialogue ?? '',
      betterMove:
        s.approaches[0]?.coachingOnConditional && status === 'conditional'
          ? s.approaches[0].coachingOnConditional
          : `${s.departmentLabel}の懸念に答える根拠をヒアリングで押さえて臨む。`,
    });
  }
  if ((opts.missCount ?? 0) > 0) {
    out.push({
      kind: 'choice_suboptimal',
      headline: `仲間集め：懸念に刺さらないカードを${opts.missCount}回出した（−${opts.missPenalty ?? 0}点）`,
      whatHappened: '外れたカードは「懸念への応答精度」として総合点から差し引かれた。',
      betterMove: '相手の懸念の言葉（下線）と、カードの「わかったこと／言えること」が噛み合うかを確かめてから出す。',
    });
  }
  return out;
}

/**
 * リザルトに出す合意書。炎上した懸念の条項は「撤回」とし、炎上していれば合意書全体が発効していないことを注記する
 * （押し通した方針と、ほかの合意条件が食い違ったまま並ばないようにする）。
 */
export function agreementsForResult(
  agreements: ReadonlyArray<MeetingAgreement>,
  views: ReadonlyArray<RiskAftermathView> | undefined
): { agreements: MeetingAgreement[]; notice?: string } {
  const burned = (views ?? []).filter((v) => v.outcome === 'burned');
  if (burned.length === 0) return { agreements: [...agreements] };
  const burnedIds = new Set(burned.map((v) => v.questionId));
  const policies = burned.map((v) => quote(v.policyLabel)).join('');
  return {
    agreements: agreements.map((a) => (burnedIds.has(a.sourceId) ? { ...a, revoked: true } : a)),
    notice: `🔥 ${policies}はこの合意書の条件と食い違ったまま着手され、炎上で計画は凍結。この合意書は発効していません（もう一度決裁に挑むときの下書きとして残します）。`,
  };
}
