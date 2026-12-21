import { describe, expect, it } from 'vitest';
import {
  VOICEVOX_LIMITS,
  VOICEVOX_SPEAKERS,
  applyVoicevoxOverrides,
  buildWebSpeechPlan,
  computeVoiceStyle,
  computeVoicevoxProfile,
  pickBestJapaneseVoice,
  splitIntoSpeechChunks,
  type PersonaVoiceKind,
  type VoicevoxAudioQuery,
} from '../voiceStyleEngine';
import { probeVoicevox, synthesizeVoicevoxChunk } from '../voicevoxClient';
import type { Expression } from '@/types';

const baseQuery: VoicevoxAudioQuery = {
  speedScale: 1,
  pitchScale: 0,
  intonationScale: 1,
  volumeScale: 1,
  prePhonemeLength: 0.1,
  postPhonemeLength: 0.1,
  pauseLengthScale: 1,
  accent_phrases: [{ x: 1 }],
};

describe('computeVoicevoxProfile（決定論プロファイル）', () => {
  it('同一入力で同一結果', () => {
    const a = computeVoicevoxProfile({ avatarSeed: 's1', trust: 60, expression: 'neutral' });
    const b = computeVoicevoxProfile({ avatarSeed: 's1', trust: 60, expression: 'neutral' });
    expect(a).toEqual(b);
  });

  it('ペルソナごとに話者IDと話速/抑揚/間が分かれる', () => {
    const p = (persona: PersonaVoiceKind) => computeVoicevoxProfile({ avatarSeed: 'x', trust: 50, persona });
    expect(p('cautious_veteran').speakerId).toBe(VOICEVOX_SPEAKERS.kurononTakehiro);
    expect([VOICEVOX_SPEAKERS.namineRitsu, VOICEVOX_SPEAKERS.shikokuMetan]).toContain(p('logical_speedy').speakerId);
    expect(p('logical_speedy').speedScale).toBeGreaterThan(p('cautious_veteran').speedScale);
    expect(p('polite_cooperative').intonationScale).toBeGreaterThan(p('cautious_veteran').intonationScale);
    expect(p('cautious_veteran').pauseLengthScale).toBeGreaterThan(p('logical_speedy').pauseLengthScale);
  });

  it('感情・信頼度で変化し、全値が範囲内', () => {
    const emotions: Expression[] = ['neutral', 'impressed', 'guarded', 'sweating', 'angry'];
    const imp = computeVoicevoxProfile({ avatarSeed: 'x', trust: 50, expression: 'impressed', persona: 'logical_speedy' });
    const grd = computeVoicevoxProfile({ avatarSeed: 'x', trust: 50, expression: 'guarded', persona: 'logical_speedy' });
    expect(imp.intonationScale).toBeGreaterThan(grd.intonationScale);
    const hi = computeVoicevoxProfile({ avatarSeed: 'x', trust: 90, persona: 'polite_cooperative' });
    const lo = computeVoicevoxProfile({ avatarSeed: 'x', trust: 10, persona: 'polite_cooperative' });
    expect(hi.intonationScale).toBeGreaterThan(lo.intonationScale);
    for (const e of emotions) for (const t of [0, 50, 100]) for (const persona of ['polite_cooperative', 'cautious_veteran', 'logical_speedy'] as const) {
      const r = computeVoicevoxProfile({ avatarSeed: 'q', trust: t, expression: e, persona, speedMultiplier: 3 });
      expect(r.speedScale).toBeGreaterThanOrEqual(VOICEVOX_LIMITS.speedScale.min);
      expect(r.speedScale).toBeLessThanOrEqual(VOICEVOX_LIMITS.speedScale.max);
      expect(Math.abs(r.pitchScale)).toBeLessThanOrEqual(0.15);
      expect(r.postPhonemeLength).toBeLessThanOrEqual(1.5);
    }
  });

  it('computeVoiceStyle の既存挙動は変わらない', () => {
    const s = computeVoiceStyle({ avatarSeed: 'a', trust: 50 });
    expect(s.rate).toBeGreaterThan(1.4);
    expect(s.pauseMs).toBe(250);
  });
});

describe('splitIntoSpeechChunks（文節分割）', () => {
  it('句点・疑問符・感嘆符で分割し語尾種別を付与', () => {
    const c = splitIntoSpeechChunks('承知しました。本当ですか？すごい！');
    expect(c.map((x) => x.kind)).toEqual(['statement', 'question', 'exclaim']);
    expect(c[1]!.pitchDelta).toBeGreaterThan(0);
    expect(c[2]!.intonationDelta).toBeGreaterThan(c[1]!.intonationDelta);
  });

  it('…… は間が長い、最終チャンクの間は 0', () => {
    const c = splitIntoSpeechChunks('うーん……そうですね。');
    expect(c[0]!.kind).toBe('ellipsis');
    expect(c[0]!.pauseFactor).toBeGreaterThan(1);
    expect(c[c.length - 1]!.pauseFactor).toBe(0);
  });

  it('長文は読点で息継ぎ分割され、結合しても元の文字列', () => {
    const t = '現場のデータがまだ整理できていないので、まず棚卸しから始めさせてください。';
    const c = splitIntoSpeechChunks(t);
    expect(c.length).toBeGreaterThan(1);
    expect(c[0]!.kind).toBe('phrase');
    expect(c.map((x) => x.text).join('')).toBe(t);
  });

  it('空文字は空配列', () => {
    expect(splitIntoSpeechChunks('  ')).toEqual([]);
  });
});

describe('applyVoicevoxOverrides', () => {
  const profile = computeVoicevoxProfile({ avatarSeed: 'x', trust: 50, persona: 'polite_cooperative' });

  it('元を破壊せず、未知フィールドを保持し、プロファイルで上書き', () => {
    const out = applyVoicevoxOverrides(baseQuery, profile);
    expect(baseQuery.speedScale).toBe(1);
    expect(out.accent_phrases).toEqual([{ x: 1 }]);
    expect(out.speedScale).toBe(profile.speedScale);
    expect(out.intonationScale).toBe(profile.intonationScale);
    expect(out.pauseLengthScale).toBe(profile.pauseLengthScale);
  });

  it('疑問文は語尾上げ・抑揚増、ellipsis は後ろの間が長い、最終は短い', () => {
    const [q] = splitIntoSpeechChunks('本当ですか？それは');
    const [e] = splitIntoSpeechChunks('うーん……そうです');
    const plain = applyVoicevoxOverrides(baseQuery, profile);
    const qo = applyVoicevoxOverrides(baseQuery, profile, q);
    const eo = applyVoicevoxOverrides(baseQuery, profile, e);
    expect(qo.intonationScale).toBeGreaterThan(plain.intonationScale);
    expect(qo.pitchScale).toBeGreaterThanOrEqual(plain.pitchScale);
    expect(eo.postPhonemeLength).toBeGreaterThan(qo.postPhonemeLength);
    const last = applyVoicevoxOverrides(baseQuery, profile, { ...q!, pauseFactor: 0 });
    expect(last.postPhonemeLength).toBe(0.1);
  });
});

describe('Web Speech 強化フォールバック', () => {
  it('チャンクごとの再生計画（間・pitch 微調整）', () => {
    const style = computeVoiceStyle({ avatarSeed: 'a', trust: 50 });
    const plan = buildWebSpeechPlan('はい。本当ですか？', style);
    expect(plan).toHaveLength(2);
    expect(plan[0]!.pauseMs).toBe(style.pauseMs);
    expect(plan[1]!.pauseMs).toBe(0);
    expect(plan[1]!.pitch).toBeGreaterThan(style.pitch);
  });

  it('日本語音声を優先順位で選ぶ / 無ければ null', () => {
    const v = (name: string, lang = 'ja-JP') => ({ name, lang });
    expect(pickBestJapaneseVoice([v('Alex', 'en-US')])).toBeNull();
    expect(pickBestJapaneseVoice([v('Google 日本語'), v('Kyoko'), v('Alex', 'en-US')])?.name).toBe('Kyoko');
    expect(pickBestJapaneseVoice([v('Microsoft Keita'), v('Microsoft Nanami')])?.name).toBe('Microsoft Nanami');
    expect(pickBestJapaneseVoice([v('Unknown')], 's')?.name).toBe('Unknown');
  });
});

describe('VOICEVOX クライアント（フォールバック）', () => {
  const ok = (body: unknown) => ({ ok: true, status: 200, json: async () => body, blob: async () => new Blob(['wav']) }) as unknown as Response;

  it('未起動（fetch 失敗）は false、起動中は true、タイムアウトも false', async () => {
    expect(await probeVoicevox({ fetchImpl: async () => { throw new Error('refused'); } })).toBe(false);
    expect(await probeVoicevox({ fetchImpl: async () => ok('0.14') })).toBe(true);
    expect(await probeVoicevox({ probeTimeoutMs: 20, fetchImpl: () => new Promise(() => undefined) })).toBe(false);
  });

  it('audio_query → 上書き → synthesis の順に呼び、上書き済みボディを送る', async () => {
    const calls: { url: string; body?: string }[] = [];
    const fetchImpl = async (url: string, init?: RequestInit) => {
      calls.push({ url, body: init?.body as string | undefined });
      return url.includes('/audio_query') ? ok(baseQuery) : ok(null);
    };
    const profile = computeVoicevoxProfile({ avatarSeed: 'x', trust: 50, persona: 'cautious_veteran' });
    await synthesizeVoicevoxChunk('こんにちは', profile, undefined, true, { fetchImpl });
    expect(calls[0]!.url).toContain(`/audio_query?text=${encodeURIComponent('こんにちは')}&speaker=${profile.speakerId}`);
    expect(calls[1]!.url).toContain('/synthesis');
    expect(JSON.parse(calls[1]!.body!).speedScale).toBe(profile.speedScale);
  });

  it('audio_query 失敗は reject（呼び出し側が Web Speech へフォールバック）', async () => {
    const profile = computeVoicevoxProfile({ trust: 50 });
    await expect(
      synthesizeVoicevoxChunk('x', profile, undefined, true, { fetchImpl: async () => ({ ok: false, status: 500 }) as Response }),
    ).rejects.toThrow();
  });
});
