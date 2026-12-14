import { motion } from 'framer-motion';
import type { ReactNode } from 'react';
import { CharacterAvatar } from '@/components/common';
import type { CharacterProfile, Expression } from '@/types';

export type BossAura = 'threat' | 'softened' | 'resolved';

const AURA_COLOR: Record<BossAura, { glow: string; ring: string; label: string }> = {
  threat: {
    glow: 'rgba(168,85,247,0.55)',
    ring: 'rgba(244,63,94,0.55)',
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
    <div className="relative flex flex-col items-center justify-center h-full min-h-[240px]">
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
          className="!w-[clamp(220px,44vh,380px)] !h-[clamp(220px,44vh,380px)] !rounded-[36px] !border-4 !border-amber-300/90 !shadow-[0_0_40px_8px_rgba(0,0,0,0.6)]"
        />
      </motion.div>
      <div className="relative mt-3 w-full max-w-[300px] rounded-lg bg-slate-950/80 border-2 border-amber-300/80 px-3 py-1.5 text-center">
        <div className="text-xl font-black text-white tracking-wide">{character.name}</div>
        <div className="text-xs font-bold text-amber-200">{title}</div>
        <div className="absolute -top-3 right-2 text-[10px] font-black rounded-full bg-amber-300 text-slate-900 px-2 py-0.5">
          {c.label}
        </div>
      </div>
    </div>
  );
}

/** 役員会議室の重厚な背景（濃いスレート／ネイビー＋縦長窓＋会議卓＋スポットライト） */
export function BossRoom({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`relative isolate overflow-hidden bg-gradient-to-b from-slate-950 via-slate-900 to-[#0b1224] text-white ${className}`}
    >
      {/* 縦長の窓 */}
      <div
        aria-hidden
        className="absolute inset-0 -z-10 opacity-40 bg-[repeating-linear-gradient(90deg,rgba(148,163,184,0.10)_0_2px,transparent_2px_150px)]"
      />
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 h-1/2 -z-10 bg-[radial-gradient(ellipse_at_30%_0%,rgba(99,102,241,0.35),transparent_60%)]"
      />
      {/* 会議卓 */}
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-28 -z-10 bg-gradient-to-t from-[#1b1208] via-[#2a1c0e]/90 to-transparent"
      />
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,transparent_55%,rgba(0,0,0,0.55)_100%)]"
      />
      {children}
    </div>
  );
}
