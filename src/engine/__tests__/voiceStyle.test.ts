import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  VOICEVOX_LIMITS,
  VOICEVOX_SPEAKERS,
  applyVoicevoxOverrides,
  buildWebSpeechPlan,
  computeVoiceStyle,
  computeVoicevoxProfile,
  PROSODY_CONTOUR,
  WEB_SPEECH_NATURAL_PITCH,
  pickBestJapaneseVoice,
  resolveVoicevoxStyleId,
  type VoicevoxSpeaker,
  shapeChunksForExpression,
  splitIntoSpeechChunks,
  type PersonaVoiceKind,
  type VoicevoxAudioQuery,
} from '../voiceStyleEngine';
import { clearVoicevoxSpeakersCache, fetchVoicevoxSpeakers, probeVoicevox, resolveRateSplit, speakWithVoicevox, synthesizeVoicevoxChunk } from '../voicevoxClient';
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

describe('抑揚カーブ（文内位置・文種・ためらい語）', () => {
  it('文頭は明るく入り、中盤は安定、平叙文末は落ちる', () => {
    const c = splitIntoSpeechChunks('現場のデータがまだ整理できていないので、まず棚卸しから始めさせてください。');
    expect(c.length).toBeGreaterThan(1);
    expect(c[0]!.position).toBe('start');
    expect(c[0]!.pitchDelta).toBe(PROSODY_CONTOUR.startPitch);
    const end = c[c.length - 1]!;
    expect(end.position).toBe('end');
    expect(end.pitchDelta).toBe(PROSODY_CONTOUR.statementEndPitch);
    for (const mid of c.slice(1, -1)) expect(mid.pitchDelta).toBe(0);
  });

  it('疑問文末は上がる（+0.08）、決定論的に同一結果', () => {
    const [q] = splitIntoSpeechChunks('本当ですか？');
    expect(q!.kind).toBe('question');
    expect(q!.pitchDelta).toBeCloseTo(PROSODY_CONTOUR.questionEndPitch + PROSODY_CONTOUR.startPitch, 2);
    expect(splitIntoSpeechChunks('本当ですか？')).toEqual(splitIntoSpeechChunks('本当ですか？'));
  });

  it('「うーん」「そうですね…」は速度 0.86 倍で直後に長めの間', () => {
    const c = splitIntoSpeechChunks('うーん……そうですね…確かに難しいです。');
    const hes = c.filter((x) => x.hesitation);
    expect(hes.map((x) => x.text)).toEqual(['うーん……', 'そうですね…']);
    for (const h of hes) {
      expect(1 + h.rateDelta).toBeCloseTo(PROSODY_CONTOUR.hesitationRateFactor, 2);
      expect(h.pauseFactor).toBeGreaterThanOrEqual(PROSODY_CONTOUR.hesitationPauseFactor);
    }
    expect(c[c.length - 1]!.hesitation).toBe(false);
    expect(c[c.length - 1]!.pauseFactor).toBe(0);
  });

  it('文頭フィラー「ええと、」は独立チャンクになり、元の文字列は保たれる', () => {
    const t = 'ええと、まず現状を整理させてください。';
    const c = splitIntoSpeechChunks(t);
    expect(c[0]!.text).toBe('ええと、');
    expect(c[0]!.hesitation).toBe(true);
    expect(c[1]!.pitchDelta).toBeCloseTo(PROSODY_CONTOUR.startPitch + PROSODY_CONTOUR.statementEndPitch, 2);
    expect(c.map((x) => x.text).join('')).toBe(t);
  });

  it('「そうですね。」の肯定はためらい扱いしない', () => {
    expect(splitIntoSpeechChunks('そうですね。')[0]!.hesitation).toBe(false);
  });

  it('感情でキャラ差が出る（impressed 抑揚強め / guarded 語尾下げ / angry 間を詰める / sweating 不規則な間）', () => {
    const chunks = splitIntoSpeechChunks('確認します。進めましょう。次に移ります。もう一度見ます。');
    const neu = shapeChunksForExpression(chunks, 'neutral');
    const imp = shapeChunksForExpression(chunks, 'impressed');
    const grd = shapeChunksForExpression(chunks, 'guarded');
    const ang = shapeChunksForExpression(chunks, 'angry');
    const swt = shapeChunksForExpression(chunks, 'sweating');
    expect(imp[0]!.intonationDelta).toBeGreaterThan(neu[0]!.intonationDelta);
    expect(grd[0]!.pitchDelta).toBeLessThan(neu[0]!.pitchDelta);
    expect(ang[0]!.pauseFactor).toBeLessThan(neu[0]!.pauseFactor);
    const pauses = new Set(swt.slice(0, -1).map((x) => x.pauseFactor));
    expect(pauses.size).toBeGreaterThan(1);
    expect(swt[swt.length - 1]!.pauseFactor).toBe(0);
    expect(chunks[0]!.pitchDelta).toBe(neu[0]!.pitchDelta); // 元は破壊しない
  });

  it('VOICEVOX は疑問文末の is_interrogative と末尾モーラのピッチを活かし、構造を壊さない', () => {
    const profile = computeVoicevoxProfile({ avatarSeed: 'x', trust: 50 });
    const [q] = splitIntoSpeechChunks('本当ですか？');
    const query = { ...baseQuery, accent_phrases: [{ moras: [{ text: 'ホ', pitch: 5 }], is_interrogative: false }, { moras: [{ text: 'カ', pitch: 5.5 }, { text: '？', pitch: 5.2 }], is_interrogative: false, extra: 1 }] };
    const out = applyVoicevoxOverrides(query, profile, q);
    const aps = out.accent_phrases as { moras: { pitch: number }[]; is_interrogative: boolean; extra?: number }[];
    expect(aps[0]!.is_interrogative).toBe(false);
    expect(aps[1]!.is_interrogative).toBe(true);
    expect(aps[1]!.extra).toBe(1);
    expect(aps[1]!.moras[1]!.pitch).toBeGreaterThan(5.2);
    expect(aps[1]!.moras[0]!.pitch).toBe(5.5);
    expect(query.accent_phrases[1]!.is_interrogative).toBe(false); // 元は不変
  });

  it('Web Speech の pitch は自然レンジ（0.82〜1.22）に収まる', () => {
    const style = { pitch: 1.4, rate: 1.5, volume: 1, pauseMs: 250, styleLabel: 't' };
    for (const e of ['impressed', 'guarded', 'sweating', 'angry', 'neutral'] as const) {
      for (const seg of buildWebSpeechPlan('本当ですか？すごい！うーん……', style, e)) {
        expect(seg.pitch).toBeLessThanOrEqual(WEB_SPEECH_NATURAL_PITCH.max);
        expect(seg.pitch).toBeGreaterThanOrEqual(WEB_SPEECH_NATURAL_PITCH.min);
      }
    }
    const low = buildWebSpeechPlan('はい。', { ...style, pitch: 0.5 });
    expect(low[0]!.pitch).toBe(WEB_SPEECH_NATURAL_PITCH.min);
  });

  it('自然音声を優先（Kyoko / Otoya / O-Ren / Nanami / Google / Keita）', () => {
    const v = (name: string) => ({ name, lang: 'ja-JP' });
    expect(pickBestJapaneseVoice([v('Microsoft Keita'), v('Otoya')])?.name).toBe('Otoya');
    expect(pickBestJapaneseVoice([v('Google 日本語'), v('O-Ren')])?.name).toBe('O-Ren');
    expect(pickBestJapaneseVoice([v('Microsoft Nanami'), v('Microsoft Nanami Online (Natural)')])?.name).toBe('Microsoft Nanami Online (Natural)');
  });
});

describe('再生中のリアルタイム速度変更（VOICEVOX）', () => {
  class FakeAudio {
    static instances: FakeAudio[] = [];
    playbackRate = 1;
    preservesPitch = false;
    webkitPreservesPitch = false;
    onended: (() => void) | null = null;
    onerror: (() => void) | null = null;
    constructor(public src: string) {
      FakeAudio.instances.push(this);
    }
    play() {
      return Promise.resolve();
    }
    pause() {}
    end() {
      this.onended?.();
    }
  }
  afterEach(() => {
    vi.unstubAllGlobals();
    FakeAudio.instances = [];
  });

  const tick = () => new Promise((r) => setTimeout(r, 0));
  const setup = () => {
    vi.stubGlobal('Audio', FakeAudio);
    const bodies: { speedScale: number }[] = [];
    const fetchImpl = async (url: string, init?: RequestInit) => {
      if (url.includes('/synthesis')) bodies.push(JSON.parse(init!.body as string));
      return { ok: true, status: 200, json: async () => baseQuery, blob: async () => new Blob(['wav']) } as unknown as Response;
    };
    return { bodies, fetchImpl };
  };

  it('resolveRateSplit: 上限内は合成側で吸収、超過分は playbackRate で補う', () => {
    expect(resolveRateSplit(1, 1)).toEqual({ speedScale: 1, synthMult: 1 });
    expect(resolveRateSplit(1, 1.5)).toEqual({ speedScale: 1.5, synthMult: 1.5 });
    const over = resolveRateSplit(1.4, 2);
    expect(over.speedScale).toBe(2); // VOICEVOX 上限
    expect(2 / over.synthMult).toBeCloseTo(1.4, 1); // 残りは playbackRate
  });

  it('setRateMultiplier で再生中の audio.playbackRate が即時更新され、先読み済みチャンクも補正される', async () => {
    const { bodies, fetchImpl } = setup();
    const profile = computeVoicevoxProfile({ avatarSeed: 'x', trust: 50, persona: 'cautious_veteran', speedMultiplier: 1 });
    const pb = speakWithVoicevox('承知しました。進めましょう。', profile, { fetchImpl });
    await tick();
    await tick();
    const first = FakeAudio.instances[0]!;
    expect(first.playbackRate).toBe(1);
    expect(first.preservesPitch).toBe(true);

    pb.setRateMultiplier(1.5);
    expect(pb.getRateMultiplier()).toBe(1.5);
    expect(first.playbackRate).toBe(1.5); // 即時反映

    first.end();
    await tick();
    await tick();
    const second = FakeAudio.instances[1]!;
    expect(second.playbackRate).toBeCloseTo(1.5, 1); // 先読み済み（旧速度）→ 比率補正
    second.end();
    await pb.done;
    expect(bodies).toHaveLength(2);
  });

  it('未合成チャンクには新しい速度が合成時に適用される', async () => {
    const { bodies, fetchImpl } = setup();
    const profile = computeVoicevoxProfile({ avatarSeed: 'x', trust: 50, persona: 'cautious_veteran', speedMultiplier: 1 });
    const pb = speakWithVoicevox('一つ目です。二つ目です。三つ目です。', profile, { fetchImpl });
    await tick();
    await tick();
    pb.setRateMultiplier(1.5);
    FakeAudio.instances[0]!.end();
    await tick();
    await tick();
    FakeAudio.instances[1]!.end();
    await tick();
    await tick();
    FakeAudio.instances[2]!.end();
    await pb.done;
    expect(bodies).toHaveLength(3);
    expect(bodies[2]!.speedScale).toBeGreaterThan(bodies[0]!.speedScale * 1.3);
    expect(FakeAudio.instances[2]!.playbackRate).toBeCloseTo(1, 1);
  });

  it('cancel 後の setRateMultiplier は無視される', async () => {
    const { fetchImpl } = setup();
    const profile = computeVoicevoxProfile({ trust: 50 });
    const pb = speakWithVoicevox('はい。', profile, { fetchImpl });
    await tick();
    await tick();
    pb.cancel();
    pb.setRateMultiplier(2);
    expect(pb.getRateMultiplier()).toBe(1);
    await pb.done;
  });
});

describe('再生中の速度変更（Web Speech: チャンク再スケジュール）', () => {
  it('速度変更で plan を作り直しても、チャンク境界は不変で rate だけ新速度になる', () => {
    const text = 'ええと、現状を整理します。本当ですか？では進めましょう。';
    const mk = (speedMultiplier: number) =>
      buildWebSpeechPlan(text, computeVoiceStyle({ avatarSeed: 'a', trust: 50, speedMultiplier }), 'neutral');
    const slow = mk(1);
    const fast = mk(2);
    expect(fast.map((x) => x.text)).toEqual(slow.map((x) => x.text)); // index/文字オフセットで再開できる
    fast.forEach((seg, i) => expect(seg.rate).toBeGreaterThan(slow[i]!.rate));
    // 残りチャンク列（現在 index 以降）を新 rate で再開できる
    expect(fast.slice(2).every((seg, i) => seg.rate > slow[i + 2]!.rate)).toBe(true);
  });
});

describe('resolveVoicevoxStyleId（/speakers 感情スタイル）', () => {
  const speakers: VoicevoxSpeaker[] = [
    { name: '四国めたん', styles: [{ id: 2, name: 'ノーマル' }, { id: 0, name: 'あまあま' }, { id: 6, name: 'ツンツン' }, { id: 37, name: 'ささやき' }, { id: 38, name: 'ヒソヒソ' }] },
    { name: '玄野武宏', styles: [{ id: 11, name: 'ノーマル' }, { id: 39, name: '喜び' }, { id: 40, name: '怒り' }] },
  ];
  it('感情に合うスタイルを解決する', () => {
    expect(resolveVoicevoxStyleId(speakers, 2, 'impressed')).toBe(0);
    expect(resolveVoicevoxStyleId(speakers, 2, 'angry')).toBe(6);
    expect(resolveVoicevoxStyleId(speakers, 2, 'guarded')).toBe(38);
    expect(resolveVoicevoxStyleId(speakers, 11, 'impressed')).toBe(39);
    expect(resolveVoicevoxStyleId(speakers, 11, 'angry')).toBe(40);
  });
  it('該当なし・neutral・話者不明・speakers 無しは baseSpeakerId へフォールバック', () => {
    expect(resolveVoicevoxStyleId(speakers, 11, 'guarded')).toBe(11);
    expect(resolveVoicevoxStyleId(speakers, 2, 'neutral')).toBe(2);
    expect(resolveVoicevoxStyleId(speakers, 999, 'angry')).toBe(999);
    expect(resolveVoicevoxStyleId(null, 3, 'angry')).toBe(3);
  });
});

describe('モーラ彫刻（vowel_length / pause_mora / アクセント核）', () => {
  const mk = (): VoicevoxAudioQuery => ({
    ...baseQuery,
    accent_phrases: [
      { moras: [{ text: 'ア', vowel_length: 0.1, pitch: 5.5 }], accent: 1, pause_mora: { text: '、', vowel_length: 0.3, pitch: 0 } },
      { moras: [{ text: 'イ', vowel_length: 0.1, pitch: 5.4 }, { text: 'ウ', vowel_length: 0.2, pitch: 5.6 }], accent: 2, pause_mora: { text: '、', vowel_length: 0.3, pitch: 0 } },
    ],
  });
  type AP = { moras: { vowel_length: number; pitch: number }[]; pause_mora: { vowel_length: number } };
  const aps = (q: VoicevoxAudioQuery) => q.accent_phrases as AP[];
  const prof = (expression: Expression) => computeVoicevoxProfile({ avatarSeed: 'x', trust: 50, expression });
  const stmt = { kind: 'statement' as const, pauseFactor: 1, pitchDelta: 0, rateDelta: 0, intonationDelta: 0 };

  it('ためらいは vowel_length ×1.18 かつ pause_mora を 0.38s 以上へ', () => {
    const out = applyVoicevoxOverrides(mk(), prof('neutral'), { ...stmt, hesitation: true });
    expect(aps(out)[0]!.moras[0]!.vowel_length).toBeCloseTo(0.118, 3);
    expect(aps(out)[1]!.moras[1]!.vowel_length).toBeCloseTo(0.236, 3);
    expect(aps(out)[0]!.pause_mora.vowel_length).toBeGreaterThanOrEqual(0.38);
  });
  it('ためらいでなければ vowel_length は不変', () => {
    const out = applyVoicevoxOverrides(mk(), prof('neutral'), stmt);
    expect(aps(out)[0]!.moras[0]!.vowel_length).toBe(0.1);
    expect(aps(out)[0]!.pause_mora.vowel_length).toBe(0.3);
  });
  it('感嘆はアクセント核の pitch が +0.12', () => {
    const out = applyVoicevoxOverrides(mk(), prof('neutral'), { ...stmt, kind: 'exclaim' });
    expect(aps(out)[1]!.moras[1]!.pitch).toBeCloseTo(5.72, 3);
    expect(aps(out)[1]!.moras[0]!.pitch).toBe(5.4);
  });
  it('pause_mora は guarded ×1.2、angry/sweating ×0.85', () => {
    expect(aps(applyVoicevoxOverrides(mk(), prof('guarded'), stmt))[0]!.pause_mora.vowel_length).toBeCloseTo(0.36, 3);
    expect(aps(applyVoicevoxOverrides(mk(), prof('angry'), stmt))[0]!.pause_mora.vowel_length).toBeCloseTo(0.255, 3);
    expect(aps(applyVoicevoxOverrides(mk(), prof('sweating'), stmt))[0]!.pause_mora.vowel_length).toBeCloseTo(0.255, 3);
  });
});

describe('/speakers 取得と synthesis パラメータ', () => {
  const ok = (body: unknown) => ({ ok: true, status: 200, json: async () => body, blob: async () => new Blob(['wav']) }) as unknown as Response;
  afterEach(() => clearVoicevoxSpeakersCache());

  it('失敗時は静かに null、成功時はキャッシュされ感情スタイルで合成し enable_interrogative_upspeak=true を付ける', async () => {
    expect(await fetchVoicevoxSpeakers({ fetchImpl: async () => { throw new Error('x'); } })).toBeNull();
    const speakers = [{ name: '四国めたん', styles: [{ id: 2, name: 'ノーマル' }, { id: 6, name: 'ツンツン' }] }];
    expect(await fetchVoicevoxSpeakers({ fetchImpl: async () => ok(speakers) })).toEqual(speakers);
    const urls: string[] = [];
    const fetchImpl = async (url: string) => {
      urls.push(url);
      return url.includes('/audio_query') ? ok(baseQuery) : ok(null);
    };
    const profile = { ...computeVoicevoxProfile({ trust: 50, expression: 'angry' }), speakerId: 2 };
    await synthesizeVoicevoxChunk('はい', profile, undefined, true, { fetchImpl });
    expect(urls[0]).toContain('speaker=6');
    expect(urls[1]).toContain('speaker=6');
    expect(urls[1]).toContain('enable_interrogative_upspeak=true');
  });
});
