/**
 * 文面から「数値＋単位」のトークンを取り出す（例: 250万円・6週間・1.5日・30%）。
 * 表記ゆれ（全角数字・桁区切り・週/週間・ヶ月/か月・％/%）は正規化して比較する。
 * 単位のない数字（年号・型番など）は対象外。
 */

const UNIT_ALIASES: Array<[RegExp, string]> = [
  [/^週間$/, '週'],
  [/^(ヶ月|か月|カ月|ケ月|ヵ月|箇月|ヶ月間|か月間|カ月間)$/, 'ヶ月'],
  [/^日間$/, '日'],
  [/^(％|パーセント)$/, '%'],
  [/^名$/, '人'],
  [/^時間半$/, '時間'],
];

// 長い単位から順に並べる（「万円」を「万」より先に、「週間」を「週」より先に）
const UNITS = [
  'パーセント',
  'ヶ月間',
  'か月間',
  'カ月間',
  'トピック',
  'ページ',
  '営業日',
  '項目',
  '店舗',
  '拠点',
  '橋梁',
  '工場',
  '時間',
  '週間',
  'ヶ月',
  'か月',
  'カ月',
  'ケ月',
  'ヵ月',
  '箇月',
  '日間',
  '年間',
  '分間',
  '秒',
  '分',
  '日',
  '週',
  '年',
  '円',
  '%',
  '％',
  '件',
  '人',
  '名',
  '台',
  '個',
  '枚',
  '倍',
  '割',
  '社',
  '店',
  '隻',
  '便',
  '回',
  '点',
  '行',
  '本',
  '冊',
  '箱',
  '基',
  '機',
  'GB',
  'TB',
  'km',
  'kg',
  't',
];

const MULTIPLIERS = ['兆', '億', '千万', '百万', '万', '千'];

const NUMBER_RE = new RegExp(
  `([0-9０-９]+(?:[,，][0-9０-９]{3})*(?:[.．][0-9０-９]+)?)(${MULTIPLIERS.join('|')})?(${UNITS.join('|')})?`,
  'g'
);

const toHalfWidth = (s: string): string =>
  s.replace(/[０-９．，]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0));

export interface NumberToken {
  /** 正規化した数値（桁区切りなし） */
  value: string;
  multiplier: string;
  unit: string;
  /** 比較用の正規化表記（例: 250万円・6週） */
  canonical: string;
  /** 原文の表記 */
  raw: string;
}

function canonicalUnit(unit: string): string {
  for (const [re, to] of UNIT_ALIASES) {
    if (re.test(unit)) return to;
  }
  if (unit === '年間') return '年';
  if (unit === '分間') return '分';
  return unit;
}

/** 文面中の「数値＋（倍率）＋単位」を列挙する。単位も倍率もない裸の数字は除外 */
export function extractNumberTokens(text: string): NumberToken[] {
  const out: NumberToken[] = [];
  for (const m of text.matchAll(NUMBER_RE)) {
    const rawValue = m[1] ?? '';
    const multiplier = m[2] ?? '';
    const unitRaw = m[3] ?? '';
    if (!multiplier && !unitRaw) continue;
    let value = toHalfWidth(rawValue).replace(/,/g, '');
    let unit = canonicalUnit(unitRaw);
    // 「2割」と「20%」は同じ数値として扱う
    if (unit === '割' && !multiplier) {
      value = String(Math.round(Number(value) * 1000) / 100);
      unit = '%';
    }
    out.push({ value, multiplier, unit, canonical: `${value}${multiplier}${unit}`, raw: m[0] });
  }
  return out;
}

/**
 * token が source の文面に「同じ数値として」出ているか。
 * 完全一致のほか、片方に単位がない場合（250万 ↔ 250万円）も一致とみなす。
 */
export function tokenAppearsIn(token: NumberToken, sourceTokens: NumberToken[]): boolean {
  return sourceTokens.some((s) => {
    if (s.value !== token.value || s.multiplier !== token.multiplier) return false;
    if (s.unit === token.unit) return true;
    return !s.unit || !token.unit;
  });
}

/** 複数の文面をまとめてトークン化する（undefined は無視） */
export function tokensOf(...texts: Array<string | undefined | null>): NumberToken[] {
  return texts.flatMap((t) => (t ? extractNumberTokens(t) : []));
}

/**
 * 事実の数値ではなく言い回しとして頻出するトークン（「1件ずつ」「1人で」「根拠を2枚」など）。
 * 検査A/Eではこれを対象外にして誤検知を減らす。
 */
export function isGenericToken(t: NumberToken): boolean {
  if (t.multiplier) return false;
  if (t.value === '1' && ['件', '人', '回', '台', '個', '本', '点', '行', '社', '店', '枚', '冊', '箱', '基', '機', '便', '隻'].includes(t.unit)) {
    return true;
  }
  // コーチングの「根拠を2枚」等（つきつける事実の枚数）
  return t.unit === '枚' && Number(t.value) <= 4;
}

/** 重複を除いた canonical 一覧 */
export function uniqueTokens(tokens: NumberToken[]): NumberToken[] {
  const seen = new Set<string>();
  return tokens.filter((t) => {
    if (seen.has(t.canonical)) return false;
    seen.add(t.canonical);
    return true;
  });
}
