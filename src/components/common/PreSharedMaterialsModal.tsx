import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FileText, Mail, Presentation, Sheet, StickyNote, X } from 'lucide-react';
import type { CaseBrief, PreSharedDocType, PreSharedMaterial } from '@/types';
import { sfx } from '@/audio/sfx';
import { GlossaryText } from './GlossaryText';

const DOC_META: Record<
  PreSharedDocType,
  { label: string; color: string; Icon: typeof FileText }
> = {
  email: { label: 'メール', color: 'bg-sticky-sky', Icon: Mail },
  slide: { label: 'スライド', color: 'bg-sticky-yellow', Icon: Presentation },
  memo: { label: 'メモ', color: 'bg-sticky-mint', Icon: StickyNote },
  sheet: { label: 'シート', color: 'bg-sticky-lavender', Icon: Sheet },
};

/** 事前共有資料カード群（ブリーフィング画面・モーダル共通） */
export function PreSharedMaterialsList({
  materials,
}: {
  materials: PreSharedMaterial[];
}) {
  return (
    <div className="space-y-2.5">
      {materials.map((m) => {
        const meta = DOC_META[m.docType];
        const Icon = meta.Icon;
        return (
          <div
            key={m.id}
            className="rounded-xl border-2 border-ink/80 bg-board-surface overflow-hidden"
          >
            <div
              className={`px-3 py-1.5 ${meta.color} border-b-2 border-ink/80 flex items-center gap-2`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="text-[11px] font-black px-1.5 py-0.5 rounded bg-white/70 border border-ink/30 shrink-0">
                {meta.label}
              </span>
              <h3 className="text-xs sm:text-sm font-black text-ink leading-snug">
                <GlossaryText text={m.title} />
              </h3>
            </div>
            <div className="p-3 space-y-1.5">
              <p className="text-xs sm:text-sm font-bold text-ink/80 leading-relaxed">
                <GlossaryText text={m.summary} />
              </p>
              <ul className="space-y-1">
                {m.bullets.map((b, i) => (
                  <li
                    key={i}
                    className="text-xs sm:text-sm text-ink leading-relaxed flex gap-1.5 font-medium"
                  >
                    <span className="text-accent-primary font-black shrink-0">▸</span>
                    <span>
                      <GlossaryText text={b} />
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/** 初回・2回目以降を問わず、開閉（layoutId共有）は常に同一のキビキビしたスプリング */
const DRAWER_SPRING = { type: 'spring', stiffness: 380, damping: 32 } as const;

export interface PreSharedMaterialsDrawerProps {
  brief: CaseBrief;
  /** 初回マウント時に開いた状態で表示する（既定 false） */
  defaultOpen?: boolean;
  /** 「初回オープン済み」を覚えておく sessionStorage キー（再マウントで自動オープンを繰り返さない） */
  storageHintKey?: string;
}

const readSeen = (key?: string) => {
  if (!key) return false;
  try {
    return window.sessionStorage.getItem(key) === '1';
  } catch {
    return false;
  }
};
const markSeen = (key?: string) => {
  if (!key) return;
  try {
    window.sessionStorage.setItem(key, '1');
  } catch {
    /* sessionStorage 不可の環境では無視 */
  }
};

/** 左端フォルダタブから開く、マニラフォルダ風の事前資料ドロワー（商談〜反論まで共通） */
export function PreSharedMaterialsDrawer({
  brief,
  defaultOpen = false,
  storageHintKey,
}: PreSharedMaterialsDrawerProps) {
  const materials = brief.preSharedMaterials ?? [];
  const [open, setOpen] = useState(() => defaultOpen && !readSeen(storageHintKey));
  // 自動オープンで開いた間は「しまう」文言を出し、閉じた直後にタブをパルスさせる
  const [isIntro, setIsIntro] = useState(open);
  const [tabPulse, setTabPulse] = useState(false);
  const count = materials.length + 1;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const openDrawer = () => {
    sfx.playClick();
    setOpen(true);
  };
  const closeDrawer = () => {
    sfx.playClick();
    setOpen(false);
    if (isIntro) {
      setIsIntro(false);
      markSeen(storageHintKey);
      setTabPulse(true);
    }
  };

  useEffect(() => {
    if (!tabPulse) return;
    const t = window.setTimeout(() => setTabPulse(false), 2400);
    return () => window.clearTimeout(t);
  }, [tabPulse]);

  return (
    <>
      {!open && (
        <motion.button
          layoutId="pre-shared-folder"
          type="button"
          onClick={openDrawer}
          initial={{ x: -8 }}
          animate={{ x: 0 }}
          whileHover={{ x: 6 }}
          transition={DRAWER_SPRING}
          aria-label="事前資料を開く"
          className="fixed left-0 top-1/2 -translate-y-1/2 z-40 flex flex-col items-center gap-1.5 px-1.5 py-3 rounded-r-xl border-2 border-l-0 border-ink bg-board-manila shadow-pop-sm font-black text-ink"
        >
          <span className="text-base leading-none">📁</span>
          <span
            className="text-xs tracking-widest"
            style={{ writingMode: 'vertical-rl' }}
          >
            事前資料
          </span>
          {tabPulse && (
            // 初回だけタブの存在を知らせるパルス。開閉トランジションには影響させない
            <motion.span
              aria-hidden="true"
              className="absolute inset-0 rounded-r-xl pointer-events-none"
              initial={{ boxShadow: '0 0 0 0 rgba(255,107,53,0)' }}
              animate={{
                boxShadow: [
                  '0 0 0 0 rgba(255,107,53,0)',
                  '0 0 0 8px rgba(255,107,53,0.45)',
                  '0 0 0 0 rgba(255,107,53,0)',
                  '0 0 0 8px rgba(255,107,53,0.45)',
                  '0 0 0 0 rgba(255,107,53,0)',
                ],
              }}
              transition={{ duration: 1.6, ease: 'easeOut' }}
            />
          )}
          {tabPulse && (
            <span className="absolute left-full ml-2 top-1/2 -translate-y-1/2 whitespace-nowrap rounded-lg border-2 border-ink bg-sticky-yellow px-2 py-1 text-[11px] font-black shadow-pop-sm pointer-events-none">
              いつでもここから開けるよ！
            </span>
          )}
          <span className="min-w-5 h-5 px-1 rounded-full bg-accent-primary text-white text-[11px] flex items-center justify-center">
            {count}
          </span>
        </motion.button>
      )}

      <AnimatePresence>
        {open && (
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-ink/40 flex items-center justify-center p-3 sm:p-6"
            onClick={closeDrawer}
          >
            {/* 左端タブ（layoutId 共通）がそのまま中央へ展開／タブ位置へ吸い込まれる */}
            <motion.div
              layoutId="pre-shared-folder"
              transition={DRAWER_SPRING}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-label="事前共有資料"
              className="w-full max-w-3xl max-h-[88vh] flex flex-col overflow-hidden rounded-2xl bg-board-manila border-[3px] border-ink shadow-pop-lg"
            >
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1, transition: { delay: 0.12, duration: 0.2 } }}
                exit={{ opacity: 0, transition: { duration: 0.08 } }}
                className="flex flex-col min-h-0 flex-1"
              >
                <div className="px-4 py-2.5 bg-ink text-white flex items-center justify-between gap-2 shrink-0">
                  <div className="flex items-center gap-2 text-sm font-extrabold">
                    <span>📁</span>
                    <span>{brief.caseCode}｜案件ブリーフシート</span>
                  </div>
                  <button
                    type="button"
                    onClick={closeDrawer}
                    aria-label="閉じる"
                    className="p-1 rounded-md hover:bg-white/15"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="flex-1 min-h-0 overflow-y-auto p-3 sm:p-4 space-y-4 bg-board-surface">
                  <section className="space-y-2">
                    <h2 className="text-xs font-black text-ink flex items-center gap-1.5">
                      <span>📧</span>
                      <span>依頼メール</span>
                    </h2>
                    <div className="text-xs sm:text-sm space-y-1 pb-2 border-b-2 border-dashed border-ink/15">
                      <div className="font-extrabold text-ink">
                        {brief.clientName} {brief.senderName}（{brief.senderTitle}）
                      </div>
                      <div className="font-black text-ink">
                        <GlossaryText text={brief.emailSubject} />
                      </div>
                    </div>
                    <div className="text-sm leading-relaxed text-ink whitespace-pre-line bg-board-bg p-3 rounded-xl border border-ink/15 font-medium">
                      <GlossaryText text={brief.emailBody} />
                    </div>
                    <div className="text-xs font-bold text-ink/80 space-y-0.5">
                      <p>💰 予算感：{brief.budgetHint}</p>
                      <p>🗓 納期感：{brief.deadlineHint}</p>
                    </div>
                  </section>

                  {materials.length > 0 && (
                    <section className="space-y-2">
                      <h2 className="text-xs font-black text-ink flex items-center gap-1.5">
                        <span>🗂</span>
                        <span>事前共有資料（{materials.length}件）</span>
                      </h2>
                      <PreSharedMaterialsList materials={materials} />
                    </section>
                  )}
                </div>

                {isIntro && (
                  <div className="shrink-0 p-3 bg-board-manila border-t-2 border-ink">
                    <button
                      type="button"
                      onClick={closeDrawer}
                      className="w-full rounded-xl border-2 border-ink bg-accent-primary px-3 py-2.5 text-sm font-black text-white shadow-pop-sm hover:translate-y-0.5 transition-transform"
                    >
                      事前資料を確認した！商談を始める（左のタブにしまう）
                    </button>
                  </div>
                )}
              </motion.div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export type PreSharedMaterialsModalProps = PreSharedMaterialsDrawerProps;
export const PreSharedMaterialsModal = PreSharedMaterialsDrawer;
