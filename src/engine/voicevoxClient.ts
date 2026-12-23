import { isLocalServerHost } from './localHost';
import {
  VOICEVOX_LIMITS,
  applyVoicevoxOverrides,
  shapeChunksForExpression,
  splitIntoSpeechChunks,
  resolveVoicevoxStyleId,
  type VoicevoxAudioQuery,
  type VoicevoxSpeaker,
  type VoicevoxProfile,
} from './voiceStyleEngine';

/** VOICEVOX Engine（ローカル）の標準エンドポイント */
export const VOICEVOX_BASE_URL = 'http://127.0.0.1:50021';
export const VOICEVOX_PROBE_TIMEOUT_MS = 400;

type FetchLike = (input: string, init?: RequestInit) => Promise<Response>;

export interface VoicevoxClientOptions {
  baseUrl?: string;
  fetchImpl?: FetchLike;
  probeTimeoutMs?: number;
}

const defaultFetch = (): FetchLike | null =>
  typeof fetch === 'function' ? (i, init) => fetch(i, init) : null;

/** /version を短タイムアウトでプローブ。起動していれば true（失敗は例外にせず false） */
export async function probeVoicevox(opts: VoicevoxClientOptions = {}): Promise<boolean> {
  if (!opts.fetchImpl && !isLocalServerHost()) return false;
  const f = opts.fetchImpl ?? defaultFetch();
  if (!f) return false;
  const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = setTimeout(() => ctrl?.abort(), opts.probeTimeoutMs ?? VOICEVOX_PROBE_TIMEOUT_MS);
  try {
    const res = await Promise.race([
      f(`${opts.baseUrl ?? VOICEVOX_BASE_URL}/version`, { signal: ctrl?.signal }),
      new Promise<never>((_, rej) =>
        setTimeout(() => rej(new Error('timeout')), opts.probeTimeoutMs ?? VOICEVOX_PROBE_TIMEOUT_MS),
      ),
    ]);
    if (res.ok) await fetchVoicevoxSpeakers(opts);
    return res.ok;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

const speakersCache = new Map<string, VoicevoxSpeaker[]>();

export function clearVoicevoxSpeakersCache(): void {
  speakersCache.clear();
}

/** /speakers を取得してキャッシュ。失敗時は静かに null（固定話者IDで継続） */
export async function fetchVoicevoxSpeakers(opts: VoicevoxClientOptions = {}): Promise<VoicevoxSpeaker[] | null> {
  if (!opts.fetchImpl && !isLocalServerHost()) return null;
  const base = opts.baseUrl ?? VOICEVOX_BASE_URL;
  const cached = speakersCache.get(base);
  if (cached) return cached;
  const f = opts.fetchImpl ?? defaultFetch();
  if (!f) return null;
  try {
    const res = await f(`${base}/speakers`);
    if (!res.ok) return null;
    const json = (await res.json()) as unknown;
    if (!Array.isArray(json)) return null;
    speakersCache.set(base, json as VoicevoxSpeaker[]);
    return json as VoicevoxSpeaker[];
  } catch {
    return null;
  }
}

/** 1チャンク分の WAV を audio_query → 上書き → synthesis で生成する */
export async function synthesizeVoicevoxChunk(
  text: string,
  profile: VoicevoxProfile,
  chunk: Parameters<typeof applyVoicevoxOverrides>[2],
  isFirst: boolean,
  opts: VoicevoxClientOptions = {},
): Promise<Blob> {
  const f = opts.fetchImpl ?? defaultFetch();
  if (!f) throw new Error('fetch unavailable');
  const base = opts.baseUrl ?? VOICEVOX_BASE_URL;
  const speakerId = resolveVoicevoxStyleId(speakersCache.get(base), profile.speakerId, profile.expression ?? 'neutral');
  const qs = `text=${encodeURIComponent(text)}&speaker=${speakerId}`;
  const qRes = await f(`${base}/audio_query?${qs}`, { method: 'POST' });
  if (!qRes.ok) throw new Error(`audio_query ${qRes.status}`);
  const query = (await qRes.json()) as VoicevoxAudioQuery;
  const overridden = applyVoicevoxOverrides(query, profile, chunk, isFirst);
  const sRes = await f(`${base}/synthesis?speaker=${speakerId}&enable_interrogative_upspeak=true`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(overridden),
  });
  if (!sRes.ok) throw new Error(`synthesis ${sRes.status}`);
  return sRes.blob();
}

export interface VoicevoxPlayback {
  cancel: () => void;
  /** 全チャンク再生完了で resolve。失敗時は reject（呼び出し側でフォールバック） */
  done: Promise<void>;
  /**
   * 再生中の速度倍率を変更する（基準合成速度に対する比率。1 = 基準）。
   * 再生中の <audio>.playbackRate を即時更新し、未合成チャンクは新しい速度で合成する。
   */
  setRateMultiplier: (mult: number) => void;
  getRateMultiplier: () => number;
}

export const PLAYBACK_RATE_LIMITS = { min: 0.25, max: 4 } as const;

/**
 * 速度倍率を「合成時の speedScale」と「再生時の playbackRate」へ分配する（純関数）。
 * speedScale が VOICEVOX の上限/下限に収まる範囲は合成側で吸収し、残りを playbackRate で補う。
 */
export function resolveRateSplit(baseSpeedScale: number, mult: number): { speedScale: number; synthMult: number } {
  const m = Math.min(PLAYBACK_RATE_LIMITS.max, Math.max(PLAYBACK_RATE_LIMITS.min, Number.isFinite(mult) ? mult : 1));
  if (!(baseSpeedScale > 0)) return { speedScale: baseSpeedScale, synthMult: 1 };
  const target = Math.round(Math.min(VOICEVOX_LIMITS.speedScale.max, Math.max(VOICEVOX_LIMITS.speedScale.min, baseSpeedScale * m)) * 100) / 100;
  return { speedScale: target, synthMult: target / baseSpeedScale };
}

const clampPlayback = (v: number) => Math.min(PLAYBACK_RATE_LIMITS.max, Math.max(PLAYBACK_RATE_LIMITS.min, v));

type PitchPreservingAudio = HTMLAudioElement & { preservesPitch?: boolean; webkitPreservesPitch?: boolean };

/**
 * テキストをチャンク分割し、先読み合成しながら順に再生する。
 * 最初のチャンクの合成に失敗した場合のみ reject（＝未再生なのでフォールバック可能）。
 */
export function speakWithVoicevox(
  text: string,
  profile: VoicevoxProfile,
  opts: VoicevoxClientOptions & { onStart?: () => void; initialRateMultiplier?: number } = {},
): VoicevoxPlayback {
  const chunks = shapeChunksForExpression(splitIntoSpeechChunks(text), profile.expression);
  let cancelled = false;
  let current: HTMLAudioElement | null = null;
  let currentSynthMult = 1;
  let resolveCurrent: (() => void) | null = null;
  let rateMult = clampPlayback(opts.initialRateMultiplier ?? 1);
  const urls: string[] = [];

  const applyToCurrent = () => {
    if (current) current.playbackRate = clampPlayback(rateMult / currentSynthMult);
  };

  const play = (blob: Blob, synthMult: number) =>
    new Promise<void>((resolve) => {
      const url = URL.createObjectURL(blob);
      urls.push(url);
      const a = new Audio(url) as PitchPreservingAudio;
      a.preservesPitch = true;
      a.webkitPreservesPitch = true;
      current = a;
      currentSynthMult = synthMult;
      applyToCurrent();
      resolveCurrent = resolve;
      a.onended = () => resolve();
      a.onerror = () => resolve();
      void a.play().catch(() => resolve());
    });

  const done = (async () => {
    if (chunks.length === 0) return;
    // 合成時点の速度倍率で speedScale を決める（再生中の変更は以降のチャンクに反映）
    const synth = async (i: number) => {
      const split = resolveRateSplit(profile.speedScale, rateMult);
      const scaled = { ...profile, speedScale: split.speedScale };
      const blob = await synthesizeVoicevoxChunk(chunks[i]!.text, scaled, chunks[i]!, i === 0, opts);
      return { blob, synthMult: split.synthMult };
    };
    let next = synth(0);
    for (let i = 0; i < chunks.length; i++) {
      let item: { blob: Blob; synthMult: number };
      try {
        item = await next;
      } catch (e) {
        if (i === 0) throw e;
        return; // 途中失敗は静かに打ち切る
      }
      if (cancelled) return;
      if (i + 1 < chunks.length) {
        next = synth(i + 1);
        next.catch(() => undefined); // 未処理 rejection 回避
      }
      if (i === 0) opts.onStart?.();
      await play(item.blob, item.synthMult);
      if (cancelled) return;
    }
  })().finally(() => urls.forEach((u) => URL.revokeObjectURL(u)));

  return {
    done,
    cancel: () => {
      cancelled = true;
      current?.pause();
      current = null;
      resolveCurrent?.();
    },
    setRateMultiplier: (mult) => {
      if (cancelled || !Number.isFinite(mult) || mult <= 0) return;
      rateMult = clampPlayback(mult);
      applyToCurrent();
    },
    getRateMultiplier: () => rateMult,
  };
}
