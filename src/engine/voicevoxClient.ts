import {
  applyVoicevoxOverrides,
  splitIntoSpeechChunks,
  type VoicevoxAudioQuery,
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
    return res.ok;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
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
  const qs = `text=${encodeURIComponent(text)}&speaker=${profile.speakerId}`;
  const qRes = await f(`${base}/audio_query?${qs}`, { method: 'POST' });
  if (!qRes.ok) throw new Error(`audio_query ${qRes.status}`);
  const query = (await qRes.json()) as VoicevoxAudioQuery;
  const overridden = applyVoicevoxOverrides(query, profile, chunk, isFirst);
  const sRes = await f(`${base}/synthesis?speaker=${profile.speakerId}`, {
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
}

/**
 * テキストをチャンク分割し、先読み合成しながら順に再生する。
 * 最初のチャンクの合成に失敗した場合のみ reject（＝未再生なのでフォールバック可能）。
 */
export function speakWithVoicevox(
  text: string,
  profile: VoicevoxProfile,
  opts: VoicevoxClientOptions & { onStart?: () => void } = {},
): VoicevoxPlayback {
  const chunks = splitIntoSpeechChunks(text);
  let cancelled = false;
  let current: HTMLAudioElement | null = null;
  let resolveCurrent: (() => void) | null = null;
  const urls: string[] = [];

  const play = (blob: Blob) =>
    new Promise<void>((resolve) => {
      const url = URL.createObjectURL(blob);
      urls.push(url);
      const a = new Audio(url);
      current = a;
      resolveCurrent = resolve;
      a.onended = () => resolve();
      a.onerror = () => resolve();
      void a.play().catch(() => resolve());
    });

  const done = (async () => {
    if (chunks.length === 0) return;
    const synth = (i: number) => synthesizeVoicevoxChunk(chunks[i]!.text, profile, chunks[i]!, i === 0, opts);
    let next: Promise<Blob> = synth(0);
    for (let i = 0; i < chunks.length; i++) {
      let blob: Blob;
      try {
        blob = await next;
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
      await play(blob);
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
  };
}
