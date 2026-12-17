import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { RecoverMenu, type RecoverOption } from '../RecoverMenu';

const opts = (n: number): RecoverOption[] =>
  Array.from({ length: n }, (_, i) => ({ id: `s${i}`, label: `取りこぼした事実その${i + 1}（とても長いラベルが入ることもある）` }));

const render = (n: number, defaultOpen = false) =>
  renderToStaticMarkup(createElement(RecoverMenu, { options: opts(n), onRecover: () => {}, defaultOpen }));

describe('RecoverMenu（行動プレビュー帯の追加確認）', () => {
  it('0件なら何も描かない', () => {
    expect(render(0)).toBe('');
  });

  it('1件なら直接ボタン1個', () => {
    const html = render(1);
    expect(html).toContain('data-testid="recover-button"');
    expect(html.match(/<button/g)).toHaveLength(1);
    expect(html).toContain('追加確認：取りこぼした事実その1');
  });

  it('相手が多い案件（4件）でも帯に出るのは「追加確認（N）」1ボタンだけ（閉じた状態）', () => {
    const html = render(4);
    expect(html.match(/<button/g)).toHaveLength(1);
    expect(html).toContain('追加確認（4）');
    expect(html).not.toContain('role="menu"');
  });

  it('開くと全件が一覧に並ぶ（帯の外に上向きで浮かせる）', () => {
    const html = render(4, true);
    expect(html).toContain('role="menu"');
    expect(html.match(/role="menuitem"/g)).toHaveLength(4);
    expect(html).toMatch(/class="[^"]*absolute[^"]*bottom-full/);
  });
});

describe('行動プレビュー帯のレイアウト回帰（右バッジ群が文章欄を潰さない）', () => {
  const src = readFileSync(resolve(__dirname, '../NemawashiScreen.tsx'), 'utf8');
  const start = src.indexOf('data-testid="action-preview-band"');
  const band = src.slice(start, src.indexOf('{tensionAtEdge && (', start));

  it('帯が存在する', () => {
    expect(start).toBeGreaterThan(0);
  });

  it('文章欄に下限幅がある', () => {
    expect(band).toMatch(/className="flex items-start gap-2 min-w-\[min\(18rem,100%\)\] flex-1/);
  });

  it('右バッジ群は shrink 可能・min-w-0・flex-wrap（shrink-0 に戻さない）', () => {
    const right = band.match(/<div className="(flex flex-wrap items-center justify-end[^"]*)">/);
    const cls = (right?.[1] ?? '').split(/\s+/);
    expect(cls).toEqual(expect.arrayContaining(['flex-wrap', 'min-w-0', 'shrink']));
    expect(cls).not.toContain('shrink-0');
  });

  it('追加確認は相手ごとに並べず RecoverMenu にまとめる', () => {
    expect(band).toContain('<RecoverMenu');
    expect(band).not.toMatch(/otherRecoverables\.map\(\(s\) => \(\s*<button/);
  });
});
