import { motion } from 'framer-motion';
import type { ReactNode } from 'react';
import { CharacterAvatar } from '@/components/common';
import type { CharacterProfile, Expression } from '@/types';

export type BossAura = 'threat' | 'softened' | 'resolved';

/**
 * 決裁者の状態表現。発光・グラデーションは使わず、立ち絵のフチ色（単色リング＋inkの影オフセット）と
 * ラベルの付箋色だけで「威圧→揺らぎ→決着」を表す。
 * Tailwind JIT が拾えるようクラスはリテラルで持つ。
 */
const AURA_STYLE: Record<BossAura, { frame: string; chip: string; label: string }> = {
  threat: {
    frame: '!shadow-[0_0_0_6px_var(--color-sticky-rose),8px_8px_0_6px_var(--color-ink)]',
    chip: 'bg-sticky-rose text-ink',
    label: '威圧',
  },
  softened: {
    frame: '!shadow-[0_0_0_6px_var(--color-sticky-sky),8px_8px_0_6px_var(--color-ink)]',
    chip: 'bg-sticky-sky text-ink',
    label: '揺らぎ',
  },
  resolved: {
    frame: '!shadow-[0_0_0_6px_var(--color-sticky-yellow),8px_8px_0_6px_var(--color-ink)]',
    chip: 'bg-sticky-yellow text-ink',
    label: '決着',
  },
};

export interface BossPortraitProps {
  character: CharacterProfile;
  expression: Expression;
  aura: BossAura;
  shakeKey: number;
  title: string;
}

/** 決裁者の超大きな立ち絵。状態はフチ色とラベルで表し（発光なし）、表情は expression で変化 */
export function BossPortrait({ character, expression, aura, shakeKey, title }: BossPortraitProps) {
  const c = AURA_STYLE[aura];
  return (
    <div className="relative flex flex-1 flex-col items-center justify-center min-h-[240px]" data-boss-aura={aura}>
      <motion.div
        key={shakeKey}
        animate={shakeKey > 0 ? { x: [0, -14, 14, -10, 10, -4, 0] } : { x: 0 }}
        transition={{ duration: 0.5 }}
        className="relative"
      >
        <CharacterAvatar
          character={character}
          expression={expression}
          size="lg"
          speaking
          className={`!w-[clamp(180px,36vh,340px)] !h-[clamp(180px,36vh,340px)] !rounded-[32px] !border-4 !border-ink ${c.frame}`}
        />
      </motion.div>
      <div className="relative mt-5 w-full max-w-[300px] card-pop bg-board-surface overflow-hidden text-center">
        <div className={`h-1.5 border-b-2 border-ink ${c.chip}`} />
        <div className="px-3 py-1.5">
          <div className="text-xl font-black text-ink tracking-wide">{character.name}</div>
          <div className="jp-wrap text-xs font-bold text-ink-muted">{title}</div>
        </div>
        <div className={`absolute top-2 right-2 text-[10px] font-black rounded-full border border-ink px-2 py-0.5 ${c.chip}`}>
          {c.label}
        </div>
      </div>
    </div>
  );
}

/** 役員会議室の背景。他の画面と同じ明るい方眼紙のみ（光・グラデーションの装飾は置かない） */
export function BossRoom({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`relative isolate overflow-hidden bg-whiteboard-grid text-ink ${className}`}>
      {children}
    </div>
  );
}
