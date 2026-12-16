import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ClipboardList, Hourglass, Lightbulb, Mail } from 'lucide-react';
import { normalizeDialogueBody } from '@/engine';
import { canChooseWorkOption, describeWorkOptionBurden } from '@/engine/workloadEngine';
import type { WorkOfferResolution, WorkOptionBurden } from '@/engine/workloadEngine';
import { sfx } from '@/audio/sfx';
import { CharacterAvatar, FdePlayerAvatar, GlossaryText } from '@/components/common';
import type {
  CaseScenario,
  CharacterProfile,
  HearingSessionState,
  WorkNotice,
  WorkOffer,
  WorkPrecision,
} from '@/types';

const PRECISION_LABEL: Record<WorkPrecision, { text: string; cls: string }> = {
  rough: { text: '精度：概数', cls: 'bg-board-subtle' },
  sample: { text: '精度：標本', cls: 'bg-sticky-sky/50' },
  exact: { text: '精度：全件', cls: 'bg-sticky-lavender/60' },
};

/** 「誰の時間を使うか」を2行で並べる（選択肢の差を、相手の予定／自分の時間の軸で見比べられるように） */
function BurdenStrip({
  burden,
  charactersById,
}: {
  burden: WorkOptionBurden;
  charactersById: Record<string, CharacterProfile>;
}) {
  const nameOf = (id: string) => `${charactersById[id]?.name.split(' ')[0] ?? id}さん`;
  const othersHit = burden.delayedOwnerIds.length + burden.waitingOwnerIds.length > 0;
  const othersText = othersHit
    ? [
        ...burden.delayedOwnerIds.map((id) => `${nameOf(id)}の予定がずれる`),
        ...burden.waitingOwnerIds.map((id) => `${nameOf(id)}が待ちになる`),
      ].join('・')
    : '動かない';
  const selfParts = [
    burden.self.apCost > 0 ? `聞き込みAP -${burden.self.apCost}` : '',
    burden.self.addedTaskLabel ? `${burden.self.addedTaskLabel}を引き受ける` : '',
    burden.self.spareActionsDelta < 0 ? `仲間集めの予備 ${burden.self.spareActionsDelta}` : '',
  ].filter(Boolean);
  const selfHit = selfParts.length > 0;
  return (
    <span className="grid grid-cols-[auto_1fr] items-baseline gap-x-1.5 gap-y-0.5 rounded-lg border border-ink/30 bg-board-subtle/60 px-2 py-1 text-[11px] leading-snug">
      <span className="font-black text-ink-muted whitespace-nowrap">相手の予定</span>
      <span className={`jp-wrap font-black ${othersHit ? 'text-accent-danger' : 'text-ink'}`}>
        {othersHit ? '▲ ' : '― '}
        {othersText}
      </span>
      <span className="font-black text-ink-muted whitespace-nowrap">自分の時間</span>
      <span className={`jp-wrap font-black ${selfHit ? 'text-accent-primary' : 'text-ink'}`}>
        {selfHit ? '▲ ' : '― '}
        {selfHit ? selfParts.join('・') : '使わない'}
      </span>
    </span>
  );
}

interface WorkOfferModalProps {
  /** 予定の持ち主・連鎖（待ち）を引くために使う。省略時は「誰の時間を使うか」の帯を出さない */
  scenario?: CaseScenario;
  offer: WorkOffer | null;
  notice: WorkNotice | null;
  hearing: HearingSessionState;
  charactersById: Record<string, CharacterProfile>;
  onChoose: (optionId: string) => WorkOfferResolution | null;
  onAcknowledgeNotice: () => void;
  /** 回答結果の表示中かどうか（親はこの間、背景の盤面を操作前のまま保つ） */
  onResultOpenChange?: (open: boolean) => void;
}

/**
 * 相手の作業の申し出（ADR-0011）。代償（誰の時間がどう埋まるか）を選ぶ前に並べて見せる。
 * notice があれば、時間差で届いた連絡を同じ枠で見せる。
 */
export function WorkOfferModal({
  scenario,
  offer,
  notice,
  hearing,
  charactersById,
  onChoose,
  onAcknowledgeNotice,
  onResultOpenChange,
}: WorkOfferModalProps) {
  const [resolved, setResolved] = useState<WorkOfferResolution | null>(null);
  const resultOpen = resolved !== null;
  useEffect(() => {
    onResultOpenChange?.(resultOpen);
  }, [resultOpen, onResultOpenChange]);
  const shownOffer = resolved?.offer ?? offer;
  const open = Boolean(shownOffer) || Boolean(notice);

  const openKey = offer?.id ?? notice?.id ?? null;
  useEffect(() => {
    if (openKey) sfx.playModalPop();
  }, [openKey]);

  const closeResolved = () => {
    sfx.playClick();
    setResolved(null);
  };

  useEffect(() => {
    if (!resolved && !(notice && !shownOffer)) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Enter') return;
      e.preventDefault();
      if (resolved) closeResolved();
      else onAcknowledgeNotice();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const speaker = shownOffer
    ? charactersById[resolved?.option.replySpeakerId ?? shownOffer.speakerId]
    : notice
      ? charactersById[notice.speakerId]
      : undefined;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="work-offer-backdrop"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 320, damping: 24 }}
            className="relative w-full max-w-3xl max-h-[92vh] flex flex-col rounded-2xl border-[3px] border-ink bg-board-bg shadow-pop-lg overflow-hidden"
          >
            {/* 見出し帯（明るい付箋カラー） */}
            <div
              className={`shrink-0 border-b-[3px] border-ink px-4 py-1.5 flex items-center gap-2 font-display text-sm sm:text-base font-black text-ink ${
                shownOffer ? 'bg-sticky-sky' : 'bg-sticky-yellow'
              }`}
            >
              {shownOffer ? (
                <>
                  <ClipboardList className="w-5 h-5" aria-hidden />
                  <span>📋 調べられるけど、その分なにかが遅れる</span>
                </>
              ) : (
                <>
                  <Mail className="w-5 h-5" aria-hidden />
                  <span>📨 時間差で連絡が届いた</span>
                </>
              )}
            </div>

            {/* 相手の顔とセリフ */}
            <div className="shrink-0 flex items-start gap-3 px-4 pt-2.5 pb-1.5">
              {speaker && (
                <CharacterAvatar
                  character={speaker}
                  expression={
                    resolved ? resolved.option.replyExpression : notice && !shownOffer ? notice.expression : 'neutral'
                  }
                  size="md"
                  speaking={!resolved}
                />
              )}
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-sm font-black text-ink">{speaker?.name ?? ''}</span>
                  {shownOffer && (
                    <span className="px-2 py-0.5 rounded-full border-2 border-ink bg-sticky-yellow text-xs font-black text-ink">
                      {shownOffer.title}
                    </span>
                  )}
                </div>
                <div className="rounded-xl border-2 border-ink bg-board-surface px-3 py-1.5 text-sm font-bold leading-relaxed text-ink shadow-pop-sm">
                  「
                  <GlossaryText
                    text={
                      resolved ? resolved.option.reply : shownOffer ? shownOffer.dialogue : (notice?.dialogue ?? '')
                    }
                  />
                  」
                </div>
              </div>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto px-4 pb-2.5">
              {shownOffer && !resolved && offer && (
                <div className="space-y-1.5 pt-1">
                  <div className="jp-wrap text-xs font-black text-ink-muted">
                    どう調べる？ 精度を上げるほど、相手の予定か自分の時間を使います（正解は1つではありません）
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {offer.options.map((opt) => {
                      const avail = canChooseWorkOption(hearing, opt);
                      const pl = PRECISION_LABEL[opt.precision];
                      const burden = scenario ? describeWorkOptionBurden(opt, scenario) : null;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          disabled={!avail.ok}
                          onClick={() => {
                            const r = onChoose(opt.id);
                            if (!r) return;
                            sfx.playPanelHint();
                            setResolved(r);
                          }}
                          className="btn-pop text-left rounded-xl border-2 border-ink bg-board-surface hover:bg-sticky-yellow/30 disabled:opacity-45 disabled:cursor-not-allowed px-2.5 py-2 flex flex-col gap-1"
                        >
                          <span className="flex items-center justify-between gap-1.5">
                            <span className="text-sm font-black text-ink leading-snug">{opt.label}</span>
                            <span className={`shrink-0 px-1.5 py-0.5 rounded-md border border-ink text-[11px] font-black ${pl.cls}`}>
                              {pl.text}
                            </span>
                          </span>
                          {burden && <BurdenStrip burden={burden} charactersById={charactersById} />}
                          <span className="flex flex-wrap gap-1">
                            {opt.gainTags.map((g) => (
                              <span key={g} className="px-1.5 py-0.5 rounded-md border border-accent-success bg-sticky-mint/50 text-[11px] font-bold text-ink">
                                ＋ {g}
                              </span>
                            ))}
                          </span>
                          <span className="flex flex-wrap gap-1">
                            {opt.costTags.map((c) => (
                              <span key={c} className="px-1.5 py-0.5 rounded-md border border-accent-danger bg-sticky-rose/45 text-[11px] font-bold text-ink inline-flex items-center gap-0.5">
                                <Hourglass className="w-3 h-3" aria-hidden /> {c}
                              </span>
                            ))}
                          </span>
                          {!avail.ok && (
                            <span className="text-[11px] font-black text-accent-danger">{avail.reason}</span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {resolved && (
                <div className="space-y-2 pt-1">
                  <div className="flex items-start gap-2.5">
                    <FdePlayerAvatar expression="confident" size="sm" />
                    <div className="min-w-0 flex-1 rounded-xl border-2 border-ink bg-sticky-sky/40 px-3 py-1.5 text-sm font-bold text-ink">
                      <div className="text-xs font-black text-ink-muted mb-0.5">あなた（{resolved.option.label}）</div>
                      「<GlossaryText text={normalizeDialogueBody(resolved.option.utterance)} />」
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {resolved.option.costTags.map((c) => (
                      <span key={c} className="px-2 py-0.5 rounded-full border-2 border-ink bg-sticky-rose/50 text-xs font-black text-ink">
                        {c}
                      </span>
                    ))}
                  </div>
                  <div className="rounded-xl border-2 border-ink bg-sticky-mint/50 px-3 py-1.5 text-sm leading-relaxed text-ink">
                    <div className="flex items-center gap-1 text-xs font-black mb-0.5">
                      <Lightbulb className="w-3.5 h-3.5" /> FDEメモ
                    </div>
                    <GlossaryText text={resolved.option.coaching} />
                  </div>
                </div>
              )}

              {notice && !shownOffer && (
                <div className="space-y-2 pt-1">
                  <div className="flex flex-wrap gap-1">
                    {notice.trustDelta ? (
                      <span className="px-2 py-0.5 rounded-full border-2 border-ink bg-sticky-rose/50 text-xs font-black text-ink">
                        信頼 {notice.trustDelta}
                      </span>
                    ) : null}
                    {(notice.panelUpdates ?? []).length > 0 && (
                      <span className="px-2 py-0.5 rounded-full border-2 border-ink bg-sticky-yellow text-xs font-black text-ink">
                        ホワイトボードに要件が届いた
                      </span>
                    )}
                  </div>
                  <div className="rounded-xl border-2 border-ink bg-sticky-yellow/50 px-3 py-1.5 text-sm leading-relaxed text-ink">
                    <div className="flex items-center gap-1 text-xs font-black mb-0.5">
                      <Lightbulb className="w-3.5 h-3.5" /> FDEメモ
                    </div>
                    <GlossaryText text={notice.coaching} />
                  </div>
                </div>
              )}
            </div>

            <div className="shrink-0 h-[52px] border-t-[3px] border-ink bg-board-manila px-4 flex items-center justify-end">
              {resolved ? (
                <button
                  type="button"
                  autoFocus
                  onClick={closeResolved}
                  className="btn-pop px-5 py-2 rounded-xl bg-sticky-yellow font-black text-sm text-ink"
                >
                  [ 聞き込みに戻る（Enter） ]
                </button>
              ) : notice && !shownOffer ? (
                <button
                  type="button"
                  autoFocus
                  onClick={onAcknowledgeNotice}
                  className="btn-pop px-5 py-2 rounded-xl bg-sticky-yellow font-black text-sm text-ink"
                >
                  [ 確認した（Enter） ]
                </button>
              ) : (
                <span className="text-xs font-bold text-ink-muted">
                  ※ 右上の「みんなの今日の予定」が、選んだ結果に合わせて変わります
                </span>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
