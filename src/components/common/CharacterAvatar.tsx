import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import type { CharacterProfile, CharacterRole, Expression } from '@/types';

export interface CharacterAvatarProps {
  character: CharacterProfile;
  expression: Expression;
  size?: 'sm' | 'md' | 'lg';
  speaking?: boolean;
  className?: string;
}

const SIZE_CLASSES: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'w-12 h-12 rounded-xl border-2',
  md: 'w-[76px] h-[76px] rounded-2xl border-2',
  lg: 'w-28 h-28 rounded-[22px] border-[3px]',
};

const SKIN_TONES = ['#FDE4CE', '#F8D4B4', '#F4C7A2', '#FFE8D4'] as const;
const HAIR_COLORS = ['#2A2E3F', '#4A3426', '#334155', '#5C3D2E', '#646B7A'] as const;

function hashString(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash);
}

interface AvatarTraits {
  skin: string;
  hairColor: string;
  hairStyle: number;
  hasGlasses: boolean;
  glassesRound: boolean;
  hasFacialHair: boolean;
  outfitColor: string;
  shirtColor: string;
}

function deriveTraits(character: CharacterProfile): AvatarTraits {
  const seed = hashString(`${character.avatarSeed}:${character.role}:${character.id}`);
  const skin = SKIN_TONES[seed % SKIN_TONES.length] ?? SKIN_TONES[0];

  // 役員・現場ベテランは落ち着いた髪色になりやすい
  const hairIdx =
    character.role === 'executive' && seed % 2 === 0
      ? 4
      : (seed >> 3) % HAIR_COLORS.length;
  const hairColor = HAIR_COLORS[hairIdx] ?? HAIR_COLORS[0];

  const hairStyleByRole: Record<CharacterRole, number[]> = {
    sponsor: [0, 2, 4],
    field: [1, 5, 0],
    it: [2, 1, 3],
    executive: [3, 5, 0],
    legal: [4, 0, 3],
    pm: [4, 2, 0],
  };
  const candidates = hairStyleByRole[character.role];
  const hairStyle = candidates[(seed >> 5) % candidates.length] ?? 0;

  const hasGlasses =
    character.role === 'it' ||
    character.role === 'legal' ||
    (seed >> 7) % 3 === 0;
  const glassesRound = (seed >> 9) % 2 === 0;
  const hasFacialHair =
    (character.role === 'field' || character.role === 'executive') &&
    (seed >> 11) % 3 === 0;

  const outfitDefaults: Record<CharacterRole, string> = {
    sponsor: '#2563EB',
    field: '#334155',
    it: '#4F46E5',
    executive: '#1E293B',
    legal: '#374151',
    pm: '#0D9488',
  };

  const outfitColor = character.accentColor || outfitDefaults[character.role];
  const shirtColor = character.role === 'field' ? '#E2E8F0' : '#FFFFFF';

  return {
    skin,
    hairColor,
    hairStyle,
    hasGlasses,
    glassesRound,
    hasFacialHair,
    outfitColor,
    shirtColor,
  };
}

function getExpressionBackdrop(expression: Expression): string {
  switch (expression) {
    case 'angry':
      return '#FFE4E6';
    case 'sweating':
      return '#E0F2FE';
    case 'impressed':
      return '#FEF9C3';
    case 'guarded':
      return '#ECEAE4';
    case 'neutral':
    default:
      return '#F7F5EE';
  }
}

export const CharacterAvatar: React.FC<CharacterAvatarProps> = ({
  character,
  expression,
  size = 'md',
  speaking = false,
  className = '',
}) => {
  const traits = useMemo(() => deriveTraits(character), [character]);
  const backdrop = getExpressionBackdrop(expression);

  const renderHairBack = () => {
    // ボブ・ポニーテール用の後ろ髪
    if (traits.hairStyle === 4) {
      return (
        <g>
          <path
            d="M27 42 C24 58 26 76 34 84 L86 84 C94 76 96 58 93 42 Z"
            fill={traits.hairColor}
            stroke="#1F2430"
            strokeWidth="3"
            strokeLinejoin="round"
          />
        </g>
      );
    }
    if (traits.hairStyle === 2) {
      return (
        <circle
          cx="92"
          cy="44"
          r="11"
          fill={traits.hairColor}
          stroke="#1F2430"
          strokeWidth="3"
        />
      );
    }
    return null;
  };

  const renderHairFront = () => {
    switch (traits.hairStyle) {
      case 0: // 端正な七三サイドパート
        return (
          <path
            d="M28 50 C27 28 42 18 60 18 C78 18 93 28 92 50 C88 40 80 34 69 34 C56 34 45 41 34 42 C31 44 29 47 28 50 Z"
            fill={traits.hairColor}
            stroke="#1F2430"
            strokeWidth="3"
            strokeLinejoin="round"
          />
        );
      case 1: // 現場・エンジニア系のツンツン短髪
        return (
          <path
            d="M28 50 C27 32 34 22 44 20 L49 14 L56 20 L66 14 L72 21 L82 19 C90 25 93 36 92 50 C87 40 78 35 67 36 L60 32 L52 37 C42 36 33 41 28 50 Z"
            fill={traits.hairColor}
            stroke="#1F2430"
            strokeWidth="3"
            strokeLinejoin="round"
          />
        );
      case 2: // 親しみやすい前髪ぱっつん＋まとめ髪
        return (
          <path
            d="M28 50 C28 27 42 18 60 18 C78 18 92 27 92 50 C86 38 78 36 72 39 L67 34 L59 39 L52 34 L44 39 C37 37 32 41 28 50 Z"
            fill={traits.hairColor}
            stroke="#1F2430"
            strokeWidth="3"
            strokeLinejoin="round"
          />
        );
      case 3: // 役員・管理職のオールバック風
        return (
          <path
            d="M28 48 C28 28 41 17 60 17 C79 17 92 28 92 48 C88 37 80 30 60 30 C40 30 32 37 28 48 Z"
            fill={traits.hairColor}
            stroke="#1F2430"
            strokeWidth="3"
            strokeLinejoin="round"
          />
        );
      case 4: // 知的ボブスタイル
        return (
          <path
            d="M26 52 C26 26 40 17 60 17 C80 17 94 26 94 52 C88 41 81 36 73 36 C65 36 60 40 53 40 C43 40 33 43 26 52 Z"
            fill={traits.hairColor}
            stroke="#1F2430"
            strokeWidth="3"
            strokeLinejoin="round"
          />
        );
      case 5: // ベテラン短髪・さっぱり刈り上げ
      default:
        return (
          <path
            d="M30 47 C30 27 43 19 60 19 C77 19 90 27 90 47 C84 37 74 33 60 33 C46 33 36 37 30 47 Z"
            fill={traits.hairColor}
            stroke="#1F2430"
            strokeWidth="3"
            strokeLinejoin="round"
          />
        );
    }
  };

  const renderOutfit = () => {
    const { outfitColor, shirtColor } = traits;
    return (
      <g>
        {/* 首 */}
        <rect
          x="51"
          y="78"
          width="18"
          height="16"
          rx="6"
          fill={traits.skin}
          stroke="#1F2430"
          strokeWidth="3"
        />
        {/* 肩・胴体 */}
        <path
          d="M16 118 C18 96 34 89 60 89 C86 89 102 96 104 118 Z"
          fill={outfitColor}
          stroke="#1F2430"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        {/* シャツVゾーン */}
        <path
          d="M46 90 L60 112 L74 90 Z"
          fill={shirtColor}
          stroke="#1F2430"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        {/* 役職別の衣装アクセント */}
        {(character.role === 'executive' || character.role === 'sponsor') && (
          <>
            <path
              d="M57 94 L63 94 L65 114 L60 118 L55 114 Z"
              fill={character.role === 'executive' ? '#E11D48' : '#F59E0B'}
              stroke="#1F2430"
              strokeWidth="2"
            />
            {character.role === 'executive' && (
              <circle
                cx="80"
                cy="103"
                r="3.2"
                fill="#FACC15"
                stroke="#1F2430"
                strokeWidth="1.5"
              />
            )}
          </>
        )}
        {character.role === 'field' && (
          <>
            {/* 作業着ファスナー＆胸ポケットペン */}
            <line
              x1="60"
              y1="94"
              x2="60"
              y2="118"
              stroke="#1F2430"
              strokeWidth="2.5"
            />
            <rect
              x="74"
              y="102"
              width="13"
              height="10"
              rx="2"
              fill="#F8FAFC"
              stroke="#1F2430"
              strokeWidth="2"
            />
            <line
              x1="78"
              y1="98"
              x2="78"
              y2="104"
              stroke="#F59E0B"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </>
        )}
        {(character.role === 'it' || character.role === 'pm') && (
          <>
            {/* 社員証ストラップ */}
            <path
              d="M47 91 L60 109 L73 91"
              fill="none"
              stroke="#F59E0B"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <rect
              x="54"
              y="108"
              width="12"
              height="9"
              rx="2"
              fill="#FFFBEB"
              stroke="#1F2430"
              strokeWidth="2"
            />
          </>
        )}
        {character.role === 'legal' && (
          <path
            d="M46 91 L53 105 L60 99 L67 105 L74 91"
            fill="none"
            stroke="#1F2430"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
        )}
      </g>
    );
  };

  const renderFaceExpression = () => {
    switch (expression) {
      case 'guarded':
        return (
          <g>
            {/* 疑い眉 */}
            <path
              d="M39 48 L53 50"
              stroke="#1F2430"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <path
              d="M67 50 L81 47"
              stroke="#1F2430"
              strokeWidth="3"
              strokeLinecap="round"
            />
            {/* ジト目（半目） */}
            <rect
              x="41"
              y="54"
              width="12"
              height="6"
              rx="2"
              fill="#FFFFFF"
              stroke="#1F2430"
              strokeWidth="2.2"
            />
            <circle cx="48" cy="57.5" r="2.3" fill="#1F2430" />
            <line
              x1="40"
              y1="54"
              x2="54"
              y2="54"
              stroke="#1F2430"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <rect
              x="67"
              y="54"
              width="12"
              height="6"
              rx="2"
              fill="#FFFFFF"
              stroke="#1F2430"
              strokeWidth="2.2"
            />
            <circle cx="74" cy="57.5" r="2.3" fill="#1F2430" />
            <line
              x1="66"
              y1="54"
              x2="80"
              y2="54"
              stroke="#1F2430"
              strokeWidth="3"
              strokeLinecap="round"
            />
            {/* 真一文字の口 */}
            <path
              d={speaking ? 'M53 73 Q60 71 67 73 Q60 76 53 73 Z' : 'M52 73 L68 72'}
              fill={speaking ? '#1F2430' : 'none'}
              stroke="#1F2430"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
          </g>
        );

      case 'sweating':
        return (
          <g>
            {/* 困り眉 */}
            <path
              d="M39 51 Q46 46 53 48"
              fill="none"
              stroke="#1F2430"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            <path
              d="M81 51 Q74 46 67 48"
              fill="none"
              stroke="#1F2430"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            {/* 焦り目（白目大きめ＋小さめ瞳） */}
            <circle
              cx="47"
              cy="58"
              r="5.5"
              fill="#FFFFFF"
              stroke="#1F2430"
              strokeWidth="2.2"
            />
            <circle cx="48" cy="58" r="2.1" fill="#1F2430" />
            <circle
              cx="73"
              cy="58"
              r="5.5"
              fill="#FFFFFF"
              stroke="#1F2430"
              strokeWidth="2.2"
            />
            <circle cx="72" cy="58" r="2.1" fill="#1F2430" />
            {/* ギザギザ焦り口 */}
            <path
              d="M51 74 Q54 71 57 74 T63 74 T69 74"
              fill="none"
              stroke="#1F2430"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            {/* 頬の少し青い影 */}
            <ellipse cx="38" cy="66" rx="4.5" ry="2.5" fill="#93C5FD" opacity="0.55" />
            <ellipse cx="82" cy="66" rx="4.5" ry="2.5" fill="#93C5FD" opacity="0.55" />
          </g>
        );

      case 'impressed':
        return (
          <g>
            {/* 上がり眉 */}
            <path
              d="M39 46 Q46 42 53 46"
              fill="none"
              stroke="#1F2430"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            <path
              d="M67 46 Q74 42 81 46"
              fill="none"
              stroke="#1F2430"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            {/* キラキラ目 */}
            <circle cx="47" cy="57" r="4.8" fill="#1F2430" />
            <circle cx="45.5" cy="55.3" r="1.9" fill="#FFFFFF" />
            <circle cx="49" cy="58.8" r="1" fill="#FACC15" />
            <circle cx="73" cy="57" r="4.8" fill="#1F2430" />
            <circle cx="71.5" cy="55.3" r="1.9" fill="#FFFFFF" />
            <circle cx="75" cy="58.8" r="1" fill="#FACC15" />
            {/* 明るいチーク */}
            <ellipse cx="38" cy="65" rx="5.5" ry="3" fill="#FDA4AF" opacity="0.7" />
            <ellipse cx="82" cy="65" rx="5.5" ry="3" fill="#FDA4AF" opacity="0.7" />
            {/* ニッコリ開いた口 */}
            <path
              d="M50 70 Q60 82 70 70 Z"
              fill="#F43F5E"
              stroke="#1F2430"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <path
              d="M53 71 L67 71"
              stroke="#FFFFFF"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </g>
        );

      case 'angry':
        return (
          <g>
            {/* 鋭いV字怒り眉 */}
            <path
              d="M38 45 L54 52"
              stroke="#1F2430"
              strokeWidth="3.4"
              strokeLinecap="round"
            />
            <path
              d="M82 45 L66 52"
              stroke="#1F2430"
              strokeWidth="3.4"
              strokeLinecap="round"
            />
            {/* キリッとした怒り目 */}
            <ellipse cx="47" cy="58" rx="4.2" ry="3.8" fill="#1F2430" />
            <circle cx="46" cy="56.8" r="1.3" fill="#FFFFFF" />
            <ellipse cx="73" cy="58" rx="4.2" ry="3.8" fill="#1F2430" />
            <circle cx="72" cy="56.8" r="1.3" fill="#FFFFFF" />
            {/* 紅潮 */}
            <ellipse cx="38" cy="65" rx="5" ry="2.8" fill="#FB7185" opacity="0.65" />
            <ellipse cx="82" cy="65" rx="5" ry="2.8" fill="#FB7185" opacity="0.65" />
            {/* 怒鳴り・食いしばり口 */}
            <path
              d={
                speaking
                  ? 'M50 75 Q60 67 70 75 Q60 80 50 75 Z'
                  : 'M50 76 Q60 70 70 76'
              }
              fill={speaking ? '#E11D48' : 'none'}
              stroke="#1F2430"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        );

      case 'neutral':
      default:
        return (
          <g>
            {/* 落ち着いた眉 */}
            <path
              d="M40 48 Q47 45 53 48"
              fill="none"
              stroke="#1F2430"
              strokeWidth="2.6"
              strokeLinecap="round"
            />
            <path
              d="M67 48 Q73 45 80 48"
              fill="none"
              stroke="#1F2430"
              strokeWidth="2.6"
              strokeLinecap="round"
            />
            {/* 親しみやすい目 */}
            <ellipse cx="47" cy="57" rx="3.8" ry="4.4" fill="#1F2430" />
            <circle cx="45.8" cy="55.4" r="1.4" fill="#FFFFFF" />
            <ellipse cx="73" cy="57" rx="3.8" ry="4.4" fill="#1F2430" />
            <circle cx="71.8" cy="55.4" r="1.4" fill="#FFFFFF" />
            {/* ほんのりチーク */}
            <ellipse cx="38" cy="65" rx="4.5" ry="2.4" fill="#FCA5A5" opacity="0.4" />
            <ellipse cx="82" cy="65" rx="4.5" ry="2.4" fill="#FCA5A5" opacity="0.4" />
            {/* 穏やかな口（発話時は軽く開く） */}
            {speaking ? (
              <ellipse
                cx="60"
                cy="73"
                rx="6"
                ry="4"
                fill="#E11D48"
                stroke="#1F2430"
                strokeWidth="2.4"
              />
            ) : (
              <path
                d="M52 72 Q60 77 68 72"
                fill="none"
                stroke="#1F2430"
                strokeWidth="2.8"
                strokeLinecap="round"
              />
            )}
          </g>
        );
    }
  };

  return (
    <motion.div
      animate={
        speaking
          ? { y: [0, -4, 0, -2, 0], rotate: [0, -1.2, 0, 1.2, 0] }
          : expression === 'angry'
            ? { x: [0, -2, 2, -1, 0] }
            : { y: 0, rotate: 0, x: 0 }
      }
      transition={
        speaking
          ? { duration: 0.55, repeat: Infinity, ease: 'easeInOut' }
          : { duration: 0.35 }
      }
      className={`relative shrink-0 overflow-hidden border-ink shadow-pop-sm select-none ${SIZE_CLASSES[size]} ${className}`}
      style={{ backgroundColor: backdrop }}
      title={`${character.name}（${character.title}）`}
      aria-label={`${character.name}（${character.title}）`}
    >
      <svg
        viewBox="0 0 120 120"
        className="w-full h-full block"
        role="img"
        aria-hidden="true"
      >
        {/* 淡いドット背景 */}
        <circle cx="60" cy="60" r="52" fill={character.accentColor} opacity="0.1" />
        <circle cx="22" cy="22" r="4" fill={character.accentColor} opacity="0.2" />
        <circle cx="98" cy="26" r="3" fill={character.accentColor} opacity="0.2" />

        {/* 衣装 */}
        {renderOutfit()}

        {/* 後ろ髪 */}
        {renderHairBack()}

        {/* 耳 */}
        <circle
          cx="30"
          cy="59"
          r="6.5"
          fill={traits.skin}
          stroke="#1F2430"
          strokeWidth="2.8"
        />
        <circle
          cx="90"
          cy="59"
          r="6.5"
          fill={traits.skin}
          stroke="#1F2430"
          strokeWidth="2.8"
        />

        {/* 顔の輪郭 */}
        <rect
          x="31"
          y="27"
          width="58"
          height="57"
          rx="27"
          fill={traits.skin}
          stroke="#1F2430"
          strokeWidth="3"
        />

        {/* 表情パーツ */}
        {renderFaceExpression()}

        {/* ひげ（一部シード） */}
        {traits.hasFacialHair && (
          <path
            d="M52 78 Q60 82 68 78"
            fill="none"
            stroke={traits.hairColor}
            strokeWidth="2.5"
            strokeLinecap="round"
            opacity="0.7"
          />
        )}

        {/* メガネ */}
        {traits.hasGlasses && (
          <g stroke="#1F2430" strokeWidth="2.3" fill="rgba(255,255,255,0.2)">
            {traits.glassesRound ? (
              <>
                <circle cx="47" cy="57" r="9" />
                <circle cx="73" cy="57" r="9" />
                <line x1="56" y1="57" x2="64" y2="57" />
              </>
            ) : (
              <>
                <rect x="37" y="50" width="19" height="13" rx="3" />
                <rect x="64" y="50" width="19" height="13" rx="3" />
                <line x1="56" y1="56" x2="64" y2="56" />
              </>
            )}
          </g>
        )}

        {/* 前髪 */}
        {renderHairFront()}

        {/* 表情エフェクト：冷や汗 */}
        {expression === 'sweating' && (
          <motion.g
            animate={{ y: [0, 4, 0] }}
            transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut' }}
          >
            <path
              d="M93 33 C93 33 100 43 100 48 C100 52 97 55 93 55 C89 55 86 52 86 48 C86 43 93 33 93 33 Z"
              fill="#38BDF8"
              stroke="#1F2430"
              strokeWidth="2.2"
            />
            <circle cx="91" cy="48" r="1.5" fill="#FFFFFF" />
          </motion.g>
        )}

        {/* 表情エフェクト：怒りマーク */}
        {expression === 'angry' && (
          <motion.g
            animate={{ scale: [1, 1.16, 1] }}
            transition={{ duration: 0.5, repeat: Infinity, ease: 'easeInOut' }}
            style={{ originX: '95px', originY: '24px' }}
          >
            <path
              d="M89 19 L93 23 L89 27 M101 19 L97 23 L101 27 M91 15 L95 19 L99 15 M91 31 L95 27 L99 31"
              fill="none"
              stroke="#E11D48"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </motion.g>
        )}

        {/* 表情エフェクト：輝き（納得・感動） */}
        {expression === 'impressed' && (
          <motion.g
            animate={{ scale: [0.9, 1.18, 0.9], rotate: [0, 8, 0] }}
            transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
            style={{ originX: '96px', originY: '24px' }}
          >
            <path
              d="M96 12 L99 21 L108 24 L99 27 L96 36 L93 27 L84 24 L93 21 Z"
              fill="#FACC15"
              stroke="#1F2430"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <path
              d="M22 22 L24 27 L29 29 L24 31 L22 36 L20 31 L15 29 L20 27 Z"
              fill="#FACC15"
              stroke="#1F2430"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
          </motion.g>
        )}
      </svg>

      {/* 発話中のドットインジケータ */}
      {speaking && (
        <span
          className="absolute bottom-1 right-1 flex h-2.5 w-2.5"
          aria-hidden="true"
        >
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent-primary opacity-75" />
          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-accent-primary border border-ink" />
        </span>
      )}
    </motion.div>
  );
};

export type FdePlayerExpression =
  | 'confident'
  | 'thinking'
  | 'excited'
  | 'sweating';

export interface FdePlayerAvatarProps {
  expression?: FdePlayerExpression;
  size?: 'sm' | 'md' | 'lg';
  speaking?: boolean;
  className?: string;
}

function getPlayerBackdrop(expression: FdePlayerExpression): string {
  switch (expression) {
    case 'excited':
      return '#FEF9C3';
    case 'thinking':
      return '#F3E8FF';
    case 'sweating':
      return '#E0F2FE';
    case 'confident':
    default:
      return '#DBEAFE';
  }
}

export const FdePlayerAvatar: React.FC<FdePlayerAvatarProps> = ({
  expression = 'confident',
  size = 'md',
  speaking = false,
  className = '',
}) => {
  const backdrop = getPlayerBackdrop(expression);

  const renderPlayerFace = () => {
    switch (expression) {
      case 'thinking':
        return (
          <g>
            {/* 考え中の眉（片方少し上がり） */}
            <path
              d="M40 48 Q47 45 53 48"
              fill="none"
              stroke="#1F2430"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            <path
              d="M67 46 Q74 42 81 46"
              fill="none"
              stroke="#1F2430"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            {/* 右上を見る思案目 */}
            <ellipse cx="47" cy="57" rx="4.2" ry="4.5" fill="#FFFFFF" stroke="#1F2430" strokeWidth="2.2" />
            <circle cx="49" cy="55.8" r="2.2" fill="#1F2430" />
            <ellipse cx="73" cy="57" rx="4.2" ry="4.5" fill="#FFFFFF" stroke="#1F2430" strokeWidth="2.2" />
            <circle cx="75" cy="55.8" r="2.2" fill="#1F2430" />
            {/* ほんのりチーク */}
            <ellipse cx="38" cy="65" rx="4" ry="2.2" fill="#FCA5A5" opacity="0.4" />
            <ellipse cx="82" cy="65" rx="4" ry="2.2" fill="#FCA5A5" opacity="0.4" />
            {/* むむっと口 */}
            <path
              d="M54 73 Q60 71 66 74"
              fill="none"
              stroke="#1F2430"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
          </g>
        );

      case 'excited':
        return (
          <g>
            {/* キラッと上がり眉 */}
            <path
              d="M39 45 Q46 41 53 45"
              fill="none"
              stroke="#1F2430"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            <path
              d="M67 45 Q74 41 81 45"
              fill="none"
              stroke="#1F2430"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            {/* 輝く目 */}
            <circle cx="47" cy="57" r="4.8" fill="#1F2430" />
            <circle cx="45.4" cy="55.2" r="1.9" fill="#FFFFFF" />
            <circle cx="49" cy="58.6" r="1.1" fill="#FACC15" />
            <circle cx="73" cy="57" r="4.8" fill="#1F2430" />
            <circle cx="71.4" cy="55.2" r="1.9" fill="#FFFFFF" />
            <circle cx="75" cy="58.6" r="1.1" fill="#FACC15" />
            {/* 明るいチーク */}
            <ellipse cx="38" cy="65" rx="5" ry="2.8" fill="#FDA4AF" opacity="0.65" />
            <ellipse cx="82" cy="65" rx="5" ry="2.8" fill="#FDA4AF" opacity="0.65" />
            {/* 満面の笑み */}
            <path
              d="M49 69 Q60 82 71 69 Z"
              fill="#F43F5E"
              stroke="#1F2430"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <path
              d="M52 70.5 L68 70.5"
              stroke="#FFFFFF"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </g>
        );

      case 'sweating':
        return (
          <g>
            {/* 困り眉 */}
            <path
              d="M39 50 Q46 46 53 48"
              fill="none"
              stroke="#1F2430"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            <path
              d="M81 50 Q74 46 67 48"
              fill="none"
              stroke="#1F2430"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            {/* 焦り目 */}
            <circle cx="47" cy="58" r="5.2" fill="#FFFFFF" stroke="#1F2430" strokeWidth="2.2" />
            <circle cx="47.5" cy="58" r="2.1" fill="#1F2430" />
            <circle cx="73" cy="58" r="5.2" fill="#FFFFFF" stroke="#1F2430" strokeWidth="2.2" />
            <circle cx="72.5" cy="58" r="2.1" fill="#1F2430" />
            {/* 苦笑い口 */}
            <path
              d="M52 74 Q56 71 60 74 T68 73"
              fill="none"
              stroke="#1F2430"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            <ellipse cx="38" cy="66" rx="4.2" ry="2.4" fill="#93C5FD" opacity="0.55" />
            <ellipse cx="82" cy="66" rx="4.2" ry="2.4" fill="#93C5FD" opacity="0.55" />
          </g>
        );

      case 'confident':
      default:
        return (
          <g>
            {/* キリッと前向き眉 */}
            <path
              d="M39 48 L53 47"
              stroke="#1F2430"
              strokeWidth="2.9"
              strokeLinecap="round"
            />
            <path
              d="M67 47 L81 48"
              stroke="#1F2430"
              strokeWidth="2.9"
              strokeLinecap="round"
            />
            {/* 意志ある爽やかな目 */}
            <ellipse cx="47" cy="57" rx="4" ry="4.5" fill="#1F2430" />
            <circle cx="45.6" cy="55.3" r="1.5" fill="#FFFFFF" />
            <ellipse cx="73" cy="57" rx="4" ry="4.5" fill="#1F2430" />
            <circle cx="71.6" cy="55.3" r="1.5" fill="#FFFFFF" />
            {/* ほんのりチーク */}
            <ellipse cx="38" cy="65" rx="4.4" ry="2.4" fill="#FCA5A5" opacity="0.45" />
            <ellipse cx="82" cy="65" rx="4.4" ry="2.4" fill="#FCA5A5" opacity="0.45" />
            {/* 頼もしい笑顔（発話時はオープン） */}
            {speaking ? (
              <path
                d="M51 70 Q60 79 69 70 Z"
                fill="#F43F5E"
                stroke="#1F2430"
                strokeWidth="2.3"
                strokeLinejoin="round"
              />
            ) : (
              <path
                d="M51 71 Q60 78 69 70"
                fill="none"
                stroke="#1F2430"
                strokeWidth="2.9"
                strokeLinecap="round"
              />
            )}
          </g>
        );
    }
  };

  return (
    <motion.div
      animate={
        speaking
          ? { y: [0, -4, 0, -2, 0], rotate: [0, 1.2, 0, -1.2, 0] }
          : { y: 0, rotate: 0 }
      }
      transition={
        speaking
          ? { duration: 0.55, repeat: Infinity, ease: 'easeInOut' }
          : { duration: 0.3 }
      }
      className={`relative shrink-0 overflow-hidden border-ink shadow-pop-sm select-none ${SIZE_CLASSES[size]} ${className}`}
      style={{ backgroundColor: backdrop }}
      title="あなた（FDE）"
      aria-label="あなた（FDE）"
    >
      <svg
        viewBox="0 0 120 120"
        className="w-full h-full block"
        role="img"
        aria-hidden="true"
      >
        {/* 爽やかドット背景 */}
        <circle cx="60" cy="60" r="52" fill="#2563EB" opacity="0.1" />
        <circle cx="20" cy="24" r="3.5" fill="#2563EB" opacity="0.22" />
        <circle cx="98" cy="24" r="3" fill="#F59E0B" opacity="0.28" />

        {/* 首 */}
        <rect
          x="51"
          y="78"
          width="18"
          height="15"
          rx="6"
          fill="#FFE4CC"
          stroke="#1F2430"
          strokeWidth="3"
        />

        {/* カジュアルFDEジャケット＆パーカーフード風襟 */}
        <path
          d="M16 118 C18 96 34 89 60 89 C86 89 102 96 104 118 Z"
          fill="#2563EB"
          stroke="#1F2430"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        {/* 白インナーTシャツ */}
        <path
          d="M45 90 L60 114 L75 90 Z"
          fill="#FFFFFF"
          stroke="#1F2430"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        {/* 黄色FDEネックストラップ＆IDカード */}
        <path
          d="M47 91 L60 108 L73 91"
          fill="none"
          stroke="#FACC15"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <rect
          x="53"
          y="107"
          width="14"
          height="9"
          rx="2"
          fill="#FFFBEB"
          stroke="#1F2430"
          strokeWidth="2"
        />
        {/* 胸のFDEピンバッジ */}
        <circle
          cx="82"
          cy="104"
          r="4"
          fill="#FFE566"
          stroke="#1F2430"
          strokeWidth="2"
        />

        {/* 耳 */}
        <circle cx="30" cy="59" r="6.2" fill="#FFE4CC" stroke="#1F2430" strokeWidth="2.8" />
        <circle cx="90" cy="59" r="6.2" fill="#FFE4CC" stroke="#1F2430" strokeWidth="2.8" />

        {/* 顔の輪郭 */}
        <rect
          x="31"
          y="27"
          width="58"
          height="57"
          rx="27"
          fill="#FFE4CC"
          stroke="#1F2430"
          strokeWidth="3"
        />

        {/* 表情パーツ */}
        {renderPlayerFace()}

        {/* 爽やかアクティブ前髪＋アホ毛アクセント */}
        <path
          d="M27 51 C26 28 40 16 60 16 C79 16 94 28 93 51 C88 40 80 34 71 36 L65 30 L57 38 L50 31 L42 39 C35 37 30 42 27 51 Z"
          fill="#1E293B"
          stroke="#1F2430"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        {/* ピョコンと元気なアホ毛 */}
        <path
          d="M60 17 Q66 7 74 12 Q67 14 63 18"
          fill="#1E293B"
          stroke="#1F2430"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />

        {/* 表情エフェクト：ワクワク輝き */}
        {expression === 'excited' && (
          <motion.g
            animate={{ scale: [0.9, 1.18, 0.9], rotate: [0, 10, 0] }}
            transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut' }}
            style={{ originX: '96px', originY: '24px' }}
          >
            <path
              d="M96 12 L99 20 L107 23 L99 26 L96 34 L93 26 L85 23 L93 20 Z"
              fill="#FACC15"
              stroke="#1F2430"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
          </motion.g>
        )}

        {/* 表情エフェクト：考え中ミニ電球ドット */}
        {expression === 'thinking' && (
          <motion.g
            animate={{ y: [0, -3, 0] }}
            transition={{ duration: 1.3, repeat: Infinity, ease: 'easeInOut' }}
          >
            <circle cx="96" cy="24" r="9" fill="#FFFBEB" stroke="#1F2430" strokeWidth="2.2" />
            <text
              x="96"
              y="28.5"
              textAnchor="middle"
              fontSize="12"
              fontWeight="900"
              fill="#7C3AED"
            >
              ?
            </text>
          </motion.g>
        )}

        {/* 表情エフェクト：冷や汗 */}
        {expression === 'sweating' && (
          <motion.g
            animate={{ y: [0, 4, 0] }}
            transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut' }}
          >
            <path
              d="M93 33 C93 33 100 43 100 48 C100 52 97 55 93 55 C89 55 86 52 86 48 C86 43 93 33 93 33 Z"
              fill="#38BDF8"
              stroke="#1F2430"
              strokeWidth="2.2"
            />
            <circle cx="91" cy="48" r="1.5" fill="#FFFFFF" />
          </motion.g>
        )}
      </svg>

      {speaking && (
        <span
          className="absolute bottom-1 right-1 flex h-2.5 w-2.5"
          aria-hidden="true"
        >
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent-primary opacity-75" />
          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-accent-primary border border-ink" />
        </span>
      )}
    </motion.div>
  );
};
