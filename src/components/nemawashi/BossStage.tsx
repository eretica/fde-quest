import { motion } from 'framer-motion';
import type { ReactNode } from 'react';
import { CharacterAvatar } from '@/components/common';
import type { CharacterProfile, Expression } from '@/types';

export type BossAura = 'threat' | 'softened' | 'resolved';

const AURA_COLOR: Record<BossAura, { glow: string; ring: string; label: string }> = {
  threat: {
    glow: 'rgba(244,63,94,0.32)',
    ring: 'rgba(244,63,94,0.6)',
    label: '威圧',
  },
  softened: {
    glow: 'rgba(56,189,248,0.45)',
    ring: 'rgba(251,191,36,0.55)',
    label: '揺らぎ',
  },
  resolved: {
    glow: 'rgba(250,204,21,0.5)',
    ring: 'rgba(250,204,21,0.7)',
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

/** 決裁者の超大きな立ち絵。背後に威圧オーラ（状態で色が変わる）、表情は expression で変化 */
export function BossPortrait({ character, expression, aura, shakeKey, title }: BossPortraitProps) {
  const c = AURA_COLOR[aura];
  return (
    <div className="relative flex flex-1 flex-col items-center justify-center min-h-[240px]">
      <motion.div
        aria-hidden
        className="absolute left-1/2 top-[44%] -translate-x-1/2 -translate-y-1/2 w-[460px] h-[460px] rounded-full blur-2xl"
        style={{ background: `radial-gradient(circle, ${c.glow} 0%, transparent 68%)` }}
        animate={{ scale: [1, 1.14, 1], opacity: aura === 'resolved' ? 0.9 : [0.7, 1, 0.7] }}
        transition={{ duration: aura === 'threat' ? 2.2 : 3.4, repeat: Infinity }}
      />
      <motion.div
        aria-hidden
        className="absolute left-1/2 top-[44%] -translate-x-1/2 -translate-y-1/2 w-[380px] h-[380px] rounded-full border-4"
        style={{ borderColor: c.ring }}
        animate={{ scale: [0.92, 1.22], opacity: [0.8, 0] }}
        transition={{ duration: aura === 'threat' ? 1.7 : 2.6, repeat: Infinity, ease: 'easeOut' }}
      />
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
          className="!w-[clamp(180px,36vh,340px)] !h-[clamp(180px,36vh,340px)] !rounded-[32px] !border-4 !border-ink !shadow-[0_0_0_6px_#fcd34d,8px_8px_0_6px_#1F2430]"
        />
      </motion.div>
      <div className="relative mt-5 w-full max-w-[300px] card-pop bg-board-surface overflow-hidden text-center">
        <div className="h-1.5 bg-gradient-to-r from-amber-300 via-sticky-yellow to-amber-300 border-b-2 border-ink" />
        <div className="px-3 py-1.5">
          <div className="text-xl font-black text-ink tracking-wide">{character.name}</div>
          <div className="jp-wrap text-xs font-bold text-ink-muted">{title}</div>
        </div>
        <div className="absolute top-2 right-2 text-[10px] font-black rounded-full border border-ink bg-sticky-yellow text-ink px-2 py-0.5">
          {c.label}
        </div>
      </div>
    </div>
  );
}

/** 役員会議室の背景。他の画面と同じ明るい方眼紙の上に、決裁者の背後から金色の光が差す（特別感はアクセントで出す） */
export function BossRoom({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`relative isolate overflow-hidden bg-whiteboard-grid text-ink ${className}`}>
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_18%_38%,rgba(251,191,36,0.30),transparent_55%)]"
      />
      <div
        aria-hidden
        className="absolute inset-0 -z-10 opacity-70 bg-[repeating-conic-gradient(from_0deg_at_18%_42%,rgba(251,191,36,0.10)_0deg_7deg,transparent_7deg_20deg)] [mask-image:radial-gradient(ellipse_at_18%_42%,black_20%,transparent_65%)]"
      />
      {children}
    </div>
  );
}
