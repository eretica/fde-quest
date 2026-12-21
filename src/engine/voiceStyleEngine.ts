import type { Expression } from '@/types';

/** 読み上げ方言/口調プリセット */
export type SpeechStylePreset = 'standard' | 'kansai' | 'energetic' | 'calm';

/** TTS プロバイダ種別（将来 VOICEVOX 等へ差し替える拡張ポイント） */
export type TtsProviderKind = 'web_speech' | 'voicevox_local';

export interface VoiceStyleInput {
  avatarSeed?: string;
  expression?: Expression;
  /** 0〜100 */
  trust: number;
  speechStyle?: SpeechStylePreset;
  /** 読み上げ速度の倍率（デフォルト 1.5） */
  speedMultiplier?: number;
}

export const DEFAULT_SPEED_MULTIPLIER = 1.5;

export interface VoiceStyle {
  pitch: number;
  rate: number;
  volume: number;
  /** 文間ポーズ（ms）。プロバイダが対応する場合に使う */
  pauseMs: number;
  styleLabel: string;
}

/** プロバイダごとの安全範囲（Web Speech API 基準。voicevox は speedScale/pitchScale 相当へ変換して使う） */
export const VOICE_STYLE_LIMITS = {
  pitch: { min: 0.5, max: 2 },
  rate: { min: 0.85, max: 3 },
  volume: { min: 0.6, max: 1 },
  pauseMs: { min: 0, max: 800 },
} as const;

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
const round2 = (v: number) => Math.round(v * 100) / 100;

/** 文字列から 0〜1 の決定論的な値を作る */
export function seedUnit(seed: string): number {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return (h % 1000) / 1000;
}

const PRESET_DELTA: Record<SpeechStylePreset, { pitch: number; rate: number; pauseMs: number }> = {
  standard: { pitch: 0, rate: 0, pauseMs: 0 },
  kansai: { pitch: 0.04, rate: 0.04, pauseMs: -30 },
  energetic: { pitch: 0.08, rate: 0.08, pauseMs: -60 },
  calm: { pitch: -0.05, rate: -0.06, pauseMs: 80 },
};

const EXPRESSION_DELTA: Record<Expression, { pitch: number; rate: number; volume: number }> = {
  neutral: { pitch: 0, rate: 0, volume: 0 },
  impressed: { pitch: 0.12, rate: 0.08, volume: 0 },
  guarded: { pitch: -0.08, rate: -0.08, volume: -0.1 },
  // 焦り: 少し早口で声がうわずる（ピッチやや高め）
  sweating: { pitch: 0.04, rate: 0.04, volume: -0.1 },
  angry: { pitch: -0.08, rate: 0.06, volume: 0 },
};

/** 信頼度・表情・キャラ設定から声色/テンポを決定論的に算出する（純関数） */
export function computeVoiceStyle(input: VoiceStyleInput): VoiceStyle {
  const seed = input.avatarSeed ?? '';
  const trust = clamp(Number.isFinite(input.trust) ? input.trust : 50, 0, 100);
  const preset = PRESET_DELTA[input.speechStyle ?? 'standard'];
  const expr = EXPRESSION_DELTA[input.expression ?? 'neutral'];

  // キャラごとの基準値: pitch 0.9〜1.3 / rate 1.0〜1.1（のんびりしすぎないよう standard は 1.05 前後）
  let pitch = 0.9 + seedUnit(seed) * 0.4;
  let rate = 1.0 + seedUnit(`${seed}:rate`) * 0.1;
  let volume = 1;
  let pauseMs = 250;
  let label: string;

  if (trust >= 75) {
    pitch += 0.05;
    rate += 0.05;
    pauseMs -= 50;
    label = '明るくテンポ良く';
  } else if (trust <= 35) {
    pitch -= 0.05;
    rate -= 0.06;
    volume -= 0.1;
    pauseMs += 150;
    label = '重く距離感のある';
  } else {
    label = '落ち着いた通常';
  }

  pitch += preset.pitch + expr.pitch;
  rate += preset.rate + expr.rate;
  volume += expr.volume;
  pauseMs += preset.pauseMs;

  const speed = Number.isFinite(input.speedMultiplier) ? (input.speedMultiplier as number) : DEFAULT_SPEED_MULTIPLIER;
  rate *= speed;

  return {
    pitch: round2(clamp(pitch, VOICE_STYLE_LIMITS.pitch.min, VOICE_STYLE_LIMITS.pitch.max)),
    rate: round2(clamp(rate, VOICE_STYLE_LIMITS.rate.min, VOICE_STYLE_LIMITS.rate.max)),
    volume: round2(clamp(volume, VOICE_STYLE_LIMITS.volume.min, VOICE_STYLE_LIMITS.volume.max)),
    pauseMs: Math.round(clamp(pauseMs, VOICE_STYLE_LIMITS.pauseMs.min, VOICE_STYLE_LIMITS.pauseMs.max)),
    styleLabel: label,
  };
}

/* ========================================================================
 * 流暢化拡張: ペルソナ別イントネーション/間スクリプト（すべて決定論・純関数）
 * VOICEVOX Engine 用プロファイルと Web Speech API 強化フォールバックの共通基盤。
 * ====================================================================== */

/** 話し方のペルソナ種別 */
export type PersonaVoiceKind = 'polite_cooperative' | 'cautious_veteran' | 'logical_speedy';

export const PERSONA_VOICE_KINDS: readonly PersonaVoiceKind[] = [
  'polite_cooperative',
  'cautious_veteran',
  'logical_speedy',
];

/** VOICEVOX 標準話者ID（ノーマルスタイル） */
export const VOICEVOX_SPEAKERS = {
  shikokuMetan: 2,
  zundamon: 3,
  kasukabeTsumugi: 8,
  namineRitsu: 9,
  kurononTakehiro: 11,
} as const;

const PERSONA_SPEAKER_CANDIDATES: Record<PersonaVoiceKind, readonly number[]> = {
  polite_cooperative: [VOICEVOX_SPEAKERS.kasukabeTsumugi, VOICEVOX_SPEAKERS.shikokuMetan],
  cautious_veteran: [VOICEVOX_SPEAKERS.kurononTakehiro],
  logical_speedy: [VOICEVOX_SPEAKERS.namineRitsu, VOICEVOX_SPEAKERS.shikokuMetan],
};

interface PersonaTuning {
  speed: number; // speedScale の倍率
  intonation: number; // intonationScale の基準
  pitch: number; // pitchScale 加算
  pause: number; // pauseLengthScale の基準
  pre: number; // prePhonemeLength(秒)
}

const PERSONA_TUNING: Record<PersonaVoiceKind, PersonaTuning> = {
  polite_cooperative: { speed: 0.98, intonation: 1.15, pitch: 0.02, pause: 1.0, pre: 0.08 },
  cautious_veteran: { speed: 0.9, intonation: 0.9, pitch: -0.03, pause: 1.25, pre: 0.15 },
  logical_speedy: { speed: 1.1, intonation: 0.95, pitch: 0, pause: 0.8, pre: 0.05 },
};

const EMOTION_TUNING: Record<Expression, { speed: number; intonation: number; pitch: number; pause: number }> = {
  neutral: { speed: 0, intonation: 0, pitch: 0, pause: 0 },
  // 抑揚強め・少しテンポアップ・明るめ
  impressed: { speed: 0.05, intonation: 0.25, pitch: 0.05, pause: -0.12 },
  // 低め・ゆっくり・慎重（語尾下げは shapeChunksForExpression 側）
  guarded: { speed: -0.06, intonation: -0.2, pitch: -0.03, pause: 0.2 },
  // 少し早口・ピッチやや高め（不規則な短い間は shapeChunksForExpression 側）
  sweating: { speed: 0.04, intonation: -0.05, pitch: 0.03, pause: 0.05 },
  // 抑揚強め・間を詰めてキッパリ
  angry: { speed: 0.06, intonation: 0.2, pitch: -0.04, pause: -0.15 },
};

/** seed からペルソナを決定論的に選ぶ（明示指定がなければ使う） */
export function resolvePersonaKind(seed: string | undefined, explicit?: PersonaVoiceKind): PersonaVoiceKind {
  if (explicit) return explicit;
  const i = Math.floor(seedUnit(`${seed ?? ''}:persona`) * PERSONA_VOICE_KINDS.length);
  return PERSONA_VOICE_KINDS[Math.min(i, PERSONA_VOICE_KINDS.length - 1)]!;
}

export interface PersonaVoiceInput extends VoiceStyleInput {
  persona?: PersonaVoiceKind;
}

export interface VoicevoxProfile {
  persona: PersonaVoiceKind;
  /** チャンク整形（shapeChunksForExpression）に使う感情。未指定は neutral */
  expression?: Expression;
  speakerId: number;
  speedScale: number;
  pitchScale: number;
  intonationScale: number;
  volumeScale: number;
  prePhonemeLength: number;
  postPhonemeLength: number;
  pauseLengthScale: number;
  /** チャンク間の基準ポーズ(ms)。Web Speech フォールバックと共有 */
  pauseMs: number;
}

export const VOICEVOX_LIMITS = {
  speedScale: { min: 0.5, max: 2 },
  pitchScale: { min: -0.15, max: 0.15 },
  intonationScale: { min: 0, max: 2 },
  volumeScale: { min: 0.5, max: 1.5 },
  phonemeLength: { min: 0, max: 1.5 },
  pauseLengthScale: { min: 0, max: 2 },
} as const;

/** ペルソナ × 感情 × 信頼度 から VOICEVOX 用プロファイルを決定論的に算出する */
export function computeVoicevoxProfile(input: PersonaVoiceInput): VoicevoxProfile {
  const persona = resolvePersonaKind(input.avatarSeed, input.persona);
  const trust = clamp(Number.isFinite(input.trust) ? input.trust : 50, 0, 100);
  const base = computeVoiceStyle({ ...input, speedMultiplier: 1 });
  const mult = Number.isFinite(input.speedMultiplier) ? (input.speedMultiplier as number) : DEFAULT_SPEED_MULTIPLIER;
  const p = PERSONA_TUNING[persona];
  const e = EMOTION_TUNING[input.expression ?? 'neutral'];

  const trustAdj = trust >= 75 ? 1 : trust <= 35 ? -1 : 0;

  const candidates = PERSONA_SPEAKER_CANDIDATES[persona];
  let speakerId = candidates[Math.floor(seedUnit(`${input.avatarSeed ?? ''}:speaker`) * candidates.length)] ?? candidates[0]!;
  if (input.speechStyle === 'energetic') speakerId = VOICEVOX_SPEAKERS.zundamon;

  const speedScale = base.rate * p.speed * (1 + (mult - 1) * 0.4) + e.speed;
  const pitchScale = p.pitch + e.pitch + (base.pitch - 1) * 0.15;
  const intonationScale = p.intonation + e.intonation + trustAdj * 0.1;
  const pauseLengthScale = p.pause + e.pause - trustAdj * 0.1;
  const pauseMs = Math.round(clamp(base.pauseMs * (p.pause + e.pause), 0, VOICE_STYLE_LIMITS.pauseMs.max));

  return {
    persona,
    expression: input.expression ?? 'neutral',
    speakerId,
    speedScale: round2(clamp(speedScale, VOICEVOX_LIMITS.speedScale.min, VOICEVOX_LIMITS.speedScale.max)),
    pitchScale: round2(clamp(pitchScale, VOICEVOX_LIMITS.pitchScale.min, VOICEVOX_LIMITS.pitchScale.max)),
    intonationScale: round2(clamp(intonationScale, VOICEVOX_LIMITS.intonationScale.min, VOICEVOX_LIMITS.intonationScale.max)),
    volumeScale: base.volume,
    prePhonemeLength: round2(p.pre),
    postPhonemeLength: round2(clamp(pauseMs / 1000, 0, VOICEVOX_LIMITS.phonemeLength.max)),
    pauseLengthScale: round2(clamp(pauseLengthScale, VOICEVOX_LIMITS.pauseLengthScale.min, VOICEVOX_LIMITS.pauseLengthScale.max)),
    pauseMs,
  };
}

/* ---------- テキスト前処理（流暢化スクリプト） ---------- */

export type ChunkKind = 'statement' | 'phrase' | 'question' | 'exclaim' | 'ellipsis';

export interface SpeechChunk {
  text: string;
  kind: ChunkKind;
  /** 直後の間の倍率（pauseMs に掛ける。最終チャンクは 0） */
  pauseFactor: number;
  /** 語尾による調整量（Web Speech の pitch/rate 加算、VOICEVOX 用の intonation 加算） */
  pitchDelta: number;
  rateDelta: number;
  intonationDelta: number;
  /** 文内での位置（文頭→中盤→文末）。抑揚カーブ付与に使う */
  position: SentencePosition;
  /** 「うーん」「ええと」「そうですね…」等のためらい・フィラー */
  hesitation: boolean;
}

export type SentencePosition = 'only' | 'start' | 'middle' | 'end';

/** 人間味のある抑揚カーブの定数（決定論） */
export const PROSODY_CONTOUR = {
  /** 文頭はわずかに明るく入る */
  startPitch: 0.03,
  /** 平叙文末は自然に落ちる */
  statementEndPitch: -0.04,
  /** 疑問文末は上がる */
  questionEndPitch: 0.08,
  /** ためらい語の速度倍率 */
  hesitationRateFactor: 0.86,
  /** ためらい語の直後の息継ぎ（pauseFactor の下限） */
  hesitationPauseFactor: 1.6,
} as const;

type ChunkTuning = Pick<SpeechChunk, 'pauseFactor' | 'pitchDelta' | 'rateDelta' | 'intonationDelta'>;

const CHUNK_TUNING: Record<ChunkKind, ChunkTuning> = {
  statement: { pauseFactor: 1, pitchDelta: 0, rateDelta: 0, intonationDelta: 0 },
  phrase: { pauseFactor: 0.5, pitchDelta: 0, rateDelta: 0, intonationDelta: 0 },
  question: { pauseFactor: 1, pitchDelta: PROSODY_CONTOUR.questionEndPitch, rateDelta: -0.03, intonationDelta: 0.2 },
  exclaim: { pauseFactor: 0.9, pitchDelta: 0.08, rateDelta: 0.04, intonationDelta: 0.3 },
  ellipsis: { pauseFactor: 1.8, pitchDelta: -0.05, rateDelta: -0.1, intonationDelta: -0.1 },
};

const FILLER = 'うーん|ううん|うーむ|ええと|えーと|えっと|あのう|あのー|あの|まあ|そうですね|そうだなあ|そうだな';
/** ためらい語（直後が 「…」「、」または文字列末尾）。「そうですね。」は肯定なので対象外 */
const HESITATION_RE = new RegExp(`^(?:${FILLER})(?:…|\\.{2,}|[、，,]|$)`);
const FILLER_PREFIX_RE = new RegExp(`^((?:${FILLER})(?:…+|\\.{2,}|[、，,]))(.+)$`);

const LONG_SENTENCE = 18;
const MIN_PHRASE = 4;

function kindOfTerminator(term: string): ChunkKind {
  if (/…|\.{2,}|・{2,}/.test(term)) return 'ellipsis';
  if (/[？?]/.test(term)) return 'question';
  if (/[！!]/.test(term)) return 'exclaim';
  return 'statement';
}

/** 長文を句点・読点・感嘆符・疑問符で自然な息継ぎチャンクへ分割する */
export function splitIntoSpeechChunks(text: string): SpeechChunk[] {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (!clean) return [];
  const sentences = clean.match(/[^。！？!?…]+(?:…+|\.{2,}|[。！？!?]+)?|(?:…+|[。！？!?]+)/g) ?? [clean];
  const out: SpeechChunk[] = [];
  const groups: number[] = []; // out と並行: 各チャンクが属する文の番号
  let gid = 0;
  const push = (t: string, kind: ChunkKind) => {
    const s = t.trim();
    if (!s || /^[。！？!?…、，,\s]+$/.test(s)) {
      // 記号のみ: 直前チャンクに連結して語尾種別を反映
      const last = out[out.length - 1];
      if (last && s) {
        last.text += s;
        if (kind !== 'statement' && kind !== 'phrase') Object.assign(last, { kind, ...CHUNK_TUNING[kind] });
      }
      return;
    }
    out.push({ text: s, kind, ...CHUNK_TUNING[kind], position: 'only', hesitation: false });
    groups.push(gid);
  };
  for (const raw of sentences) {
    let sentence = raw.trim();
    if (!sentence) continue;
    gid++;
    // 文頭のフィラー（「ええと、」等）は独立チャンクにして息継ぎを入れる
    const fm = sentence.match(FILLER_PREFIX_RE);
    if (fm && !/^[。！？!?…、，,\s]+$/.test(fm[2]!)) {
      push(fm[1]!, /…|\.{2,}/.test(fm[1]!) ? 'ellipsis' : 'phrase');
      sentence = fm[2]!.trim();
    }
    const m = sentence.match(/(…+|\.{2,}|[。！？!?]+)$/);
    const kind = m ? kindOfTerminator(m[1]!) : 'statement';
    if (sentence.length <= LONG_SENTENCE || !/[、，,]/.test(sentence)) {
      push(sentence, kind);
      continue;
    }
    // 長文は読点で息継ぎ。短すぎる断片は次へ結合
    const parts = sentence.match(/[^、，,]+[、，,]?/g) ?? [sentence];
    const merged: string[] = [];
    let buf = '';
    for (const part of parts) {
      buf += part;
      if (buf.replace(/[、，,]/g, '').length >= MIN_PHRASE) {
        merged.push(buf);
        buf = '';
      }
    }
    if (buf) {
      if (merged.length) merged[merged.length - 1] += buf;
      else merged.push(buf);
    }
    merged.forEach((p, i) => push(p, i === merged.length - 1 ? kind : 'phrase'));
  }
  applyProsodyContour(out, groups);
  if (out.length > 0) out[out.length - 1]!.pauseFactor = 0;
  return out;
}

const r2 = (v: number) => Math.round(v * 100) / 100;

/** 文内位置（文頭→中盤→文末）・文種・ためらい語から抑揚カーブと間を決定論的に付与する */
function applyProsodyContour(chunks: SpeechChunk[], groups: number[]): void {
  const C = PROSODY_CONTOUR;
  for (let i = 0; i < chunks.length; i++) {
    const c = chunks[i]!;
    const members: number[] = [];
    groups.forEach((g, j) => {
      if (g === groups[i]) members.push(j);
    });
    const idx = members.indexOf(i);
    const hes = HESITATION_RE.test(c.text.replace(/\s/g, ''));
    const firstBody = members.find((j) => !HESITATION_RE.test(chunks[j]!.text.replace(/\s/g, '')));
    const isEnd = idx === members.length - 1;
    c.hesitation = hes;
    c.position = members.length === 1 ? 'only' : idx === 0 ? 'start' : isEnd ? 'end' : 'middle';

    const t = CHUNK_TUNING[c.kind];
    let pitch = t.pitchDelta;
    let rate = t.rateDelta;
    let pause = t.pauseFactor;
    if (hes) {
      rate = C.hesitationRateFactor - 1;
      pause = Math.max(pause, C.hesitationPauseFactor);
    } else {
      if (firstBody === i) pitch += C.startPitch;
      if (isEnd && c.kind === 'statement') pitch += C.statementEndPitch;
    }
    c.pitchDelta = r2(pitch);
    c.rateDelta = r2(rate);
    c.intonationDelta = t.intonationDelta;
    c.pauseFactor = r2(pause);
  }
}

/* ---------- 感情別のチャンク整形（キャラ差をくっきりさせる） ---------- */

/** 感情に応じて語尾・間・テンポを上乗せした新チャンク列を返す（元は破壊しない・決定論） */
export function shapeChunksForExpression(chunks: readonly SpeechChunk[], expression: Expression = 'neutral'): SpeechChunk[] {
  return chunks.map((c, i) => {
    const o: SpeechChunk = { ...c };
    if (expression === 'neutral' || c.hesitation) return o;
    const atEnd = c.position === 'end' || c.position === 'only';
    const lastChunk = c.pauseFactor === 0;
    switch (expression) {
      case 'impressed':
        o.pitchDelta += 0.02;
        o.rateDelta += 0.02;
        o.intonationDelta += 0.05;
        o.pauseFactor *= 0.9;
        break;
      case 'sweating': {
        // 不規則な短い間（テキストから決定論的に揺らす）
        const jitter = [0.6, 1.3, 0.8, 1.5][Math.floor(seedUnit(`${c.text}:${i}`) * 4)]!;
        o.pitchDelta += 0.02;
        o.rateDelta += 0.02;
        o.pauseFactor *= jitter;
        break;
      }
      case 'guarded':
        o.rateDelta -= 0.03;
        o.pauseFactor *= 1.15;
        if (atEnd && c.kind === 'statement') o.pitchDelta -= 0.02;
        break;
      case 'angry':
        o.rateDelta += 0.02;
        o.intonationDelta += 0.1;
        o.pauseFactor *= 0.7;
        if (atEnd && c.kind === 'statement') o.pitchDelta -= 0.02;
        break;
    }
    o.pitchDelta = r2(o.pitchDelta);
    o.rateDelta = r2(o.rateDelta);
    o.intonationDelta = r2(o.intonationDelta);
    o.pauseFactor = lastChunk ? 0 : r2(o.pauseFactor);
    return o;
  });
}

/* ---------- VOICEVOX audio_query 上書き ---------- */

/** VOICEVOX audio_query の主要フィールド（未知のフィールドは保持する） */
export interface VoicevoxAudioQuery {
  speedScale: number;
  pitchScale: number;
  intonationScale: number;
  volumeScale: number;
  prePhonemeLength: number;
  postPhonemeLength: number;
  pauseLengthScale?: number;
  [key: string]: unknown;
}

/** モーラ彫刻の定数（決定論） */
export const MORA_SCULPT = {
  hesitationVowelFactor: 1.18,
  hesitationPauseMin: 0.38,
  exclaimNucleusPitch: 0.12,
  guardedPauseFactor: 1.2,
  urgentPauseFactor: 0.85,
} as const;

const r3 = (v: number) => Math.round(v * 1000) / 1000;

/**
 * accent_phrases を彫刻する。
 * - 最後のアクセント句: is_interrogative と末尾モーラ pitch（疑問は上げ・平叙/ためらいは僅かに下げ）
 * - 感嘆: 最後のアクセント句のアクセント核モーラ pitch を +0.12
 * - ためらい: 全母音 vowel_length ×1.18、pause_mora.vowel_length を 0.38s 以上
 * - 感情: pause_mora.vowel_length を guarded ×1.2 / angry・sweating ×0.85
 * 想定外の構造は壊さず undefined（＝変更なし）を返す。
 */
function shapeAccentPhrases(
  raw: unknown,
  kind: ChunkKind,
  hesitation: boolean,
  expression: Expression,
): unknown[] | undefined {
  if (!Array.isArray(raw) || raw.length === 0) return undefined;
  const lastIdx = raw.length - 1;
  if (!raw[lastIdx] || typeof raw[lastIdx] !== 'object') return undefined;
  const pauseFactor =
    expression === 'guarded'
      ? MORA_SCULPT.guardedPauseFactor
      : expression === 'angry' || expression === 'sweating'
        ? MORA_SCULPT.urgentPauseFactor
        : 1;
  return raw.map((phrase, idx) => {
    if (!phrase || typeof phrase !== 'object') return phrase;
    const ap = phrase as { moras?: unknown; accent?: unknown; pause_mora?: unknown };
    const next: Record<string, unknown> = { ...(phrase as Record<string, unknown>) };
    const isLast = idx === lastIdx;
    if (isLast && kind === 'question') next.is_interrogative = true;
    if (Array.isArray(ap.moras) && ap.moras.length > 0) {
      const moras = ap.moras.map((m) => {
        if (hesitation && m && typeof m === 'object' && typeof (m as { vowel_length?: unknown }).vowel_length === 'number') {
          const mm = m as { vowel_length: number };
          return { ...mm, vowel_length: r3(mm.vowel_length * MORA_SCULPT.hesitationVowelFactor) };
        }
        return m;
      });
      if (isLast) {
        const lastM = moras[moras.length - 1] as { pitch?: unknown } | null;
        if (lastM && typeof lastM === 'object' && typeof lastM.pitch === 'number' && lastM.pitch > 0) {
          const shift = kind === 'question' ? 0.15 : kind === 'statement' || kind === 'ellipsis' ? -0.1 : 0;
          if (shift !== 0) moras[moras.length - 1] = { ...lastM, pitch: r3(lastM.pitch + shift) };
        }
        if (kind === 'exclaim' && typeof ap.accent === 'number' && ap.accent >= 1 && ap.accent <= moras.length) {
          const n = moras[ap.accent - 1] as { pitch?: unknown } | null;
          if (n && typeof n === 'object' && typeof n.pitch === 'number' && n.pitch > 0) {
            moras[ap.accent - 1] = { ...n, pitch: r3(n.pitch + MORA_SCULPT.exclaimNucleusPitch) };
          }
        }
      }
      next.moras = moras;
    }
    const pm = ap.pause_mora as { vowel_length?: unknown } | null | undefined;
    if (pm && typeof pm === 'object' && typeof pm.vowel_length === 'number') {
      let v = pm.vowel_length * pauseFactor;
      if (hesitation) v = Math.max(v, MORA_SCULPT.hesitationPauseMin);
      next.pause_mora = { ...pm, vowel_length: r3(v) };
    }
    return next;
  });
}

/** audio_query をペルソナプロファイル＋チャンク語尾で決定論的に上書きした新オブジェクトを返す */
export function applyVoicevoxOverrides<T extends VoicevoxAudioQuery>(
  query: T,
  profile: VoicevoxProfile,
  chunk?: Pick<SpeechChunk, 'kind' | 'pauseFactor' | 'pitchDelta' | 'rateDelta' | 'intonationDelta'> & { hesitation?: boolean },
  isFirst = true,
): T {
  const L = VOICEVOX_LIMITS;
  const c = chunk ?? { kind: 'statement' as const, pauseFactor: 1, pitchDelta: 0, rateDelta: 0, intonationDelta: 0, hesitation: false };
  const accentPhrases = shapeAccentPhrases(query.accent_phrases, c.kind, c.hesitation === true, profile.expression ?? 'neutral');
  return {
    ...query,
    ...(accentPhrases ? { accent_phrases: accentPhrases } : {}),
    speedScale: round2(clamp(profile.speedScale + c.rateDelta, L.speedScale.min, L.speedScale.max)),
    // Web Speech の pitch 加算(±0.1)を pitchScale(±0.15)へ約 0.3 倍で換算
    pitchScale: round2(clamp(profile.pitchScale + c.pitchDelta * 0.3, L.pitchScale.min, L.pitchScale.max)),
    intonationScale: round2(clamp(profile.intonationScale + c.intonationDelta, L.intonationScale.min, L.intonationScale.max)),
    volumeScale: profile.volumeScale,
    prePhonemeLength: isFirst ? profile.prePhonemeLength : 0.02,
    postPhonemeLength: round2(
      clamp(c.pauseFactor === 0 ? 0.1 : (profile.pauseMs / 1000) * c.pauseFactor, L.phonemeLength.min, L.phonemeLength.max),
    ),
    pauseLengthScale: round2(clamp(profile.pauseLengthScale, L.pauseLengthScale.min, L.pauseLengthScale.max)),
  };
}

/* ---------- Web Speech API 強化フォールバック ---------- */

export interface WebSpeechSegment {
  text: string;
  pitch: number;
  rate: number;
  volume: number;
  /** この発話の後に挟む間(ms) */
  pauseMs: number;
}

/** Web Speech で機械的な歪みが出にくい自然なピッチ範囲 */
export const WEB_SPEECH_NATURAL_PITCH = { min: 0.82, max: 1.22 } as const;

/** チャンク単位で pitch/rate を微調整し、チャンク間に間を入れた再生計画を作る */
export function buildWebSpeechPlan(text: string, style: VoiceStyle, expression?: Expression): WebSpeechSegment[] {
  return shapeChunksForExpression(splitIntoSpeechChunks(text), expression).map((c) => ({
    text: c.text,
    pitch: round2(clamp(style.pitch + c.pitchDelta, WEB_SPEECH_NATURAL_PITCH.min, WEB_SPEECH_NATURAL_PITCH.max)),
    rate: round2(clamp(style.rate * (1 + c.rateDelta), VOICE_STYLE_LIMITS.rate.min, VOICE_STYLE_LIMITS.rate.max)),
    volume: style.volume,
    pauseMs: Math.round(clamp(style.pauseMs * c.pauseFactor, 0, VOICE_STYLE_LIMITS.pauseMs.max)),
  }));
}

/** ロボット感の少ない日本語音声を優先する（先頭ほど高優先） */
export const PREFERRED_JA_VOICE_PATTERNS: readonly RegExp[] = [
  /Kyoko/i, // macOS / iOS
  /Otoya/i, // macOS / iOS
  /O-?Ren/i, // macOS
  /Nanami.*(Online|Natural)|(Online|Natural).*Nanami/i, // Edge ニューラル
  /Keita.*(Online|Natural)|(Online|Natural).*Keita/i,
  /Nanami/i, // Edge
  /Google.*日本語|Google.*Japanese/i, // Chrome
  /Keita/i, // Edge
  /Haruka|Ayumi|Sayaka|Ichiro/i,
];

export interface VoiceLike {
  name: string;
  lang: string;
}

/** 日本語音声から優先順位付きで選ぶ。優先音声がなければ seed で決定論的に選ぶ */
export function pickBestJapaneseVoice<T extends VoiceLike>(voices: readonly T[], seed?: string): T | null {
  const ja = voices.filter((v) => v.lang.toLowerCase().replace('_', '-').startsWith('ja'));
  if (ja.length === 0) return null;
  for (const re of PREFERRED_JA_VOICE_PATTERNS) {
    const hit = ja.find((v) => re.test(v.name));
    if (hit) return hit;
  }
  return ja[Math.floor(seedUnit(seed ?? '') * ja.length)] ?? ja[0] ?? null;
}

/* ---------- VOICEVOX /speakers 感情スタイル解決 ---------- */

export interface VoicevoxSpeakerStyle {
  id: number;
  name: string;
}
export interface VoicevoxSpeaker {
  name: string;
  styles: VoicevoxSpeakerStyle[];
}

/** 感情ごとのスタイル名の優先順（先頭ほど優先） */
export const EXPRESSION_STYLE_PREFERENCE: Record<Expression, readonly string[]> = {
  neutral: [],
  impressed: ['喜び', 'あまあま'],
  angry: ['怒り', 'ツンツン'],
  sweating: ['悲しみ', 'ヒソヒソ'],
  guarded: ['ヒソヒソ', 'ささやき', 'ツンツン'],
};

/**
 * baseSpeakerId を持つ話者の中から expression に合う感情スタイルIDを返す（純関数）。
 * 該当なし・話者不明・不正な入力は baseSpeakerId へフォールバック。
 */
export function resolveVoicevoxStyleId(
  speakers: readonly VoicevoxSpeaker[] | null | undefined,
  baseSpeakerId: number,
  expression: Expression = 'neutral',
): number {
  const prefs = EXPRESSION_STYLE_PREFERENCE[expression] ?? [];
  if (!Array.isArray(speakers) || prefs.length === 0) return baseSpeakerId;
  const owner = speakers.find((sp) => Array.isArray(sp?.styles) && sp.styles.some((st: VoicevoxSpeakerStyle) => st?.id === baseSpeakerId));
  if (!owner) return baseSpeakerId;
  for (const want of prefs) {
    const hit = owner.styles.find((st: VoicevoxSpeakerStyle) => typeof st?.id === 'number' && st.name === want);
    if (hit) return hit.id;
  }
  return baseSpeakerId;
}
