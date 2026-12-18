import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { HandCardFace, type HandCardFaceProps } from '../AllyHand';
import {
  HandDetailSheet,
  HandDetailToggle,
  detailFromFace,
  detailPreviewId,
  keepPinInHand,
  toggleDetailPin,
} from '../HandCardDetail';

const fact: HandCardFaceProps = {
  kind: 'fact',
  category: 'constraint',
  code: 'P-01',
  headline: '残り4週間・上限150万円',
  detail: '来月の入社まで残り4週間。初期予算は150万円まで。',
  pitch: '入社まで残り4週間で、初期予算の上限は150万円です。',
  reserveCorner: true,
};
const endorse: HandCardFaceProps = {
  kind: 'endorse',
  label: '情シスのお墨付き（条件付き）',
  headline: '情シスが運用を引き受ける',
  sub: '運用の手間を引き受けると言ってくれた',
  pitch: '高橋リーダーが運用は情シスで引き受けると言ってくれています。',
  reserveCorner: true,
};
const render = (p: HandCardFaceProps) => renderToStaticMarkup(createElement(HandCardFace, p));

describe('HandCardFace（手札のカード面）', () => {
  it('purpose ありの事実カードは見出し＋要点だけ（要約・台詞はカード面に出さない、要点は clamp しない）', () => {
    const html = render({ ...fact, purpose: '入社までの期限と予算の上限を伝える' });
    expect(html).toContain('data-face-mode="purpose"');
    expect(html).toContain('入社までの期限と予算の上限を伝える');
    expect(html).toContain('残り4週間・上限150万円');
    expect(html).not.toContain('わかったこと');
    expect(html).not.toContain('言えること');
    expect(html).not.toContain('初期予算は150万円まで');
    expect(html).toMatch(/data-testid="hand-card-purpose" class="(?![^"]*line-clamp)[^"]*"/);
    expect(html).toContain('P-01');
    expect(html).toContain('pr-11');
  });

  it('purpose なしの事実カードは従来の短縮表示（わかったこと・言えること）にフォールバック', () => {
    const html = render(fact);
    expect(html).toContain('data-face-mode="rich"');
    expect(html).toContain('🔎 わかったこと');
    expect(html).toContain('💬 言えること');
  });

  it('お墨付き: purpose ありでも協力主体と条件付きは上帯に残り、purpose なしは協力内容（sub）を出す', () => {
    const withP = render({ ...endorse, purpose: '更新と運用を引き取る体制を示す' });
    expect(withP).toContain('情シスのお墨付き（条件付き）');
    expect(withP).toContain('更新と運用を引き取る体制を示す');
    expect(withP).not.toContain('言ってくれた');
    const noP = render(endorse);
    expect(noP).toContain('運用の手間を引き受けると言ってくれた');
  });

  it('未獲得🔒は purpose が渡っても霧の見出しだけ（中身を開示しない）', () => {
    const html = render({ kind: 'locked', code: 'P-09', headline: '霧の見出し', purpose: '秘密の要点' });
    expect(html).toContain('霧の見出し');
    expect(html).not.toContain('秘密の要点');
  });
});

describe('手札の詳細（帯に全文・固定表示）', () => {
  it('事実カードの詳細は出典（付箋コード）・わかったこと・言えることの全文', () => {
    const d = detailFromFace({ ...fact, purpose: '期限と予算の上限を伝える' })!;
    expect(d.source).toContain('P-01');
    const html = renderToStaticMarkup(createElement(HandDetailSheet, { detail: d, pinned: true }));
    expect(html).toContain('出典：ホワイトボード P-01');
    expect(html).toContain('🔎 わかったこと');
    expect(html).toContain(fact.detail!);
    expect(html).toContain(`『${fact.pitch}』`);
    expect(html).toContain('閉じる');
    expect(html).toContain('data-pinned="true"');
  });

  it('お墨付きの詳細は協力の内容（条件付きは出典に残る）、未獲得🔒は詳細なし', () => {
    const d = detailFromFace(endorse)!;
    expect(d.source).toBe('情シスのお墨付き（条件付き）');
    const html = renderToStaticMarkup(createElement(HandDetailSheet, { detail: d, pinned: false, used: true }));
    expect(html).toContain('🤝 協力の内容');
    expect(html).toContain('✔ 出し済み');
    expect(html).toContain('「詳細」で固定');
    expect(detailFromFace({ kind: 'locked', headline: '霧' })).toBeNull();
  });

  it('「詳細」ボタンはカードを出すボタンと別の button（aria-pressed で固定状態）', () => {
    const html = renderToStaticMarkup(
      createElement(HandDetailToggle, { headline: '見出し', pinned: true, onToggle: () => {} })
    );
    expect(html.match(/<button/g)).toHaveLength(1);
    expect(html).toContain('aria-pressed="true"');
    expect(html).toContain('閉じる');
  });

  it('固定の状態遷移: タップで固定→同じ札で解除→別の札で付け替え／手札から消えたら閉じる／ホバー優先', () => {
    let pin: string | null = null;
    pin = toggleDetailPin(pin, 'a');
    expect(pin).toBe('a');
    expect(toggleDetailPin(pin, 'a')).toBeNull();
    pin = toggleDetailPin(pin, 'b');
    expect(pin).toBe('b');
    expect(keepPinInHand(pin, ['a', 'b', 'c'])).toBe('b');
    expect(keepPinInHand(pin, ['a', 'c'])).toBeNull();
    expect(keepPinInHand(null, ['a'])).toBeNull();
    expect(detailPreviewId('c', 'b')).toBe('c');
    expect(detailPreviewId(null, 'b')).toBe('b');
    expect(detailPreviewId(null, null)).toBeNull();
  });
});
