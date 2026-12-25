/**
 * 決裁バトルで懸念が決着したときの「手応え」と「総評」を作る純関数（表示専用）。
 * 判定・スコアには関与しない。結果（ExecutiveAnswerResult）を人の言葉に言い換えるだけ。
 *
 * - 手応え: 決裁者の反応として、良し悪しがひと目で分かる一言（高感触／好感触／まずまず／いまいち…）
 * - 総評: 会話欄に残す短い振り返り（良かった点／惜しかった・ダメだった点／次に活かす）
 *
 * ネタバレ方針: どの方針が正解だったかは言わない。根拠の名前は、出したもの（見出し）と、
 * 決着した方針に足りなかったもの（未取得なら霧の見出し）だけを使う。危険案の数ヶ月後の結末はリザルトに任せる。
 */
import type { ExecutiveGrade, RiskRecheckChoiceId, RiskRecheckOutcome } from '../../types/nemawashi';

export type VerdictTone = 'great' | 'good' | 'fair' | 'risky' | 'bad';

export interface BossVerdict {
  tone: VerdictTone;
  /** 色付きの丸（🟢🟡🟠🔴） */
  mark: string;
  /** 手応えのひと言（例: 高感触） */
  word: string;
  /** 会話欄の見出し（例: 手応えは上々（高感触）。決裁者は深くうなずいた） */
  headline: string;
}

export interface VerdictSource {
  grade: ExecutiveGrade;
  comboTriggered: boolean;
  isDangerous: boolean;
  riskRecheck?: { choiceId: RiskRecheckChoiceId; outcome: RiskRecheckOutcome };
  /** 打ち切りで決着した懸念は 'talk_closed'（ADR-0019） */
  policyId?: string;
}

/** 危険案で、念押しの結果が出ていないもの（決着前）。決着扱いにするなら「押し通した」と同じに読む */
function riskOutcomeOf(src: VerdictSource): RiskRecheckOutcome | undefined {
  if (src.riskRecheck) return src.riskRecheck.outcome;
  return src.isDangerous ? 'burned' : undefined;
}

export function bossVerdict(src: VerdictSource): BossVerdict {
  if (src.policyId === 'talk_closed') {
    return {
      tone: 'bad',
      mark: '🔴',
      word: '打ち切り',
      headline: '話し合いは打ち切り。この懸念は解消できないまま',
    };
  }
  const risk = riskOutcomeOf(src);
  if (risk === 'avoided') {
    return {
      tone: 'fair',
      mark: '🟡',
      word: '踏みとどまった',
      headline: '踏みとどまった。危うい方針は取り下げ、出直しになった',
    };
  }
  if (risk === 'mitigated') {
    return {
      tone: 'risky',
      mark: '🟠',
      word: 'ひとまず条件付き',
      headline: 'ひとまず条件付きで通った。ただ、危うさは残る（数ヶ月後の結末はリザルトで）',
    };
  }
  if (risk === 'burned') {
    return {
      tone: 'bad',
      mark: '🔴',
      word: '危うい',
      headline: '手応えは危うい。その場は通ったが、前提の穴を残したまま（数ヶ月後の結末はリザルトで）',
    };
  }
  switch (src.grade) {
    case 'perfect':
      return {
        tone: 'great',
        mark: '🟢',
        word: '高感触',
        headline: '手応えは上々（高感触）。決裁者は深くうなずいた',
      };
    case 'good':
      return { tone: 'good', mark: '🟢', word: '好感触', headline: '好感触。決裁者は納得してくれた' };
    case 'conditional_pass':
      return {
        tone: 'fair',
        mark: '🟡',
        word: 'まずまず',
        headline: 'まずまず。条件付きで受け入れられた',
      };
    case 'fail':
    default:
      return {
        tone: 'bad',
        mark: '🔴',
        word: 'いまいち',
        headline: 'いまいち。納得は得られず、押し切られた',
      };
  }
}

export type ReviewKind = 'good' | 'bad' | 'next';

export interface ReviewLine {
  kind: ReviewKind;
  /** 良かった点／惜しかった点／ダメだった点／次に活かす */
  label: string;
  text: string;
}

export interface BossReview {
  verdict: BossVerdict;
  lines: ReviewLine[];
}

export interface ReviewContext {
  /** 出した事実カードの見出し（お墨付きは含めない） */
  evidenceLabels: readonly string[];
  /** 助け舟を出した味方の名前（完全突破のとき） */
  assistName?: string;
  /** 決着した方針に足りなかった根拠（取得済みは見出し、未取得は霧の見出し） */
  missingLabels: readonly string[];
  /** 危険案の念押しで手元にあった根拠の見出し */
  heldLabels: readonly string[];
  /** 危険案の念押しで、手元になかった歯止めの根拠（霧の見出し） */
  safeguardMissingLabels: readonly string[];
  /** 結果のコーチング（そのまま「次に活かす」に再利用する。別に会話へは出さない） */
  coaching: string;
  /** すでに会話欄に出ているコーチング等の文。同じ文は「次に活かす」から落とす */
  shownTexts?: readonly string[];
}

/** 句点で文に分ける（句点を残す） */
export function splitSentences(text: string): string[] {
  return text
    .split(/(?<=。)/)
    .map((t) => t.trim())
    .filter(Boolean);
}

/** すでに出ている文を落とす */
export function dropShownSentences(text: string, shown: readonly string[]): string {
  if (shown.length === 0) return text;
  const pool = shown.join('\n');
  return splitSentences(text)
    .filter((sent) => !pool.includes(sent))
    .join('');
}

/** 鉤括弧で囲む。中に「」を含む見出しは二重カギにする */
export function quoteLabel(text: string): string {
  const t = text.trim();
  return t.includes('「') ? `『${t}』` : `「${t}」`;
}

/** 見出しを並べる（最大2件。それ以上は「ほか」） */
export function joinLabels(labels: readonly string[]): string {
  const uniq = [...new Set(labels.map((l) => l.trim()).filter(Boolean))];
  if (uniq.length === 0) return '';
  const head = uniq.slice(0, 2).map(quoteLabel).join('と');
  return uniq.length > 2 ? `${head}ほか` : head;
}

/** 末尾の（…）を、入れ子を考慮して切り出す。なければ null */
export function splitTrailingParen(text: string): { body: string; inner: string } | null {
  const t = text.trim();
  if (!t.endsWith('）')) return null;
  let depth = 0;
  for (let i = t.length - 1; i >= 0; i -= 1) {
    const ch = t[i];
    if (ch === '）') depth += 1;
    else if (ch === '（') {
      depth -= 1;
      if (depth === 0) {
        if (i === 0) return null;
        return { body: t.slice(0, i).trim(), inner: t.slice(i + 1, -1).trim() };
      }
    }
  }
  return null;
}

const NEXT_FALLBACK: Record<ExecutiveGrade, string> = {
  perfect: '根拠と味方の後押しをそろえてから方針を選ぶ。この形を他の懸念でも。',
  good: '懸念に答える根拠を先に出してから、方針を選ぶ。',
  conditional_pass: '方針を選ぶ前に、その方針を支える根拠がそろっているか確かめる。',
  fail: '懸念には、事実カードかお墨付きで切り返してから決裁を仰ぐ。',
};

/** 「次に活かす」: 結果のコーチングを再利用する。総評の他の行と同じ内容は落とす */
function nextLine(src: VerdictSource, ctx: ReviewContext, missingShown: boolean): string {
  let text = ctx.coaching.trim();
  if (src.riskRecheck || src.isDangerous) {
    // 危険案は「（念押しの説明）（方針そのものの教訓）」の形。説明は総評の上の行で言い換えたので、教訓だけ残す
    const split = splitTrailingParen(text);
    if (split?.inner) text = split.inner;
  }
  if (missingShown) {
    // 足りなかった根拠は「惜しかった点」で示したので重ねない
    text = text.replace(/（まだ出せていない根拠:[^）]*）/g, '');
  }
  text = dropShownSentences(text.replace(/\s+/g, ' ').trim(), ctx.shownTexts ?? []);
  return text.trim() || NEXT_FALLBACK[src.grade];
}

export function buildBossReview(src: VerdictSource, ctx: ReviewContext): BossReview {
  const verdict = bossVerdict(src);
  const lines: ReviewLine[] = [];
  const ev = joinLabels(ctx.evidenceLabels);
  const missing = joinLabels(ctx.missingLabels);
  const held = joinLabels(ctx.heldLabels);
  const good = (text: string) => lines.push({ kind: 'good', label: '良かった点', text });
  const regret = (text: string) => lines.push({ kind: 'bad', label: '惜しかった点', text });
  const bad = (text: string) => lines.push({ kind: 'bad', label: 'ダメだった点', text });
  let missingShown = false;

  const risk = riskOutcomeOf(src);
  if (risk === 'avoided' && src.riskRecheck?.choiceId === 'defer') {
    good('確認が取れていないと認め、未確認のまま進めず延期を申し出て、炎上を避けた。');
    regret('聞き込みで危うさの根拠を押さえられておらず、決め手のない延期だった。決裁は出直し（追加調査）になった。');
  } else if (risk === 'avoided') {
    good(held ? `聞き込みの${held}と照らし合わせ、方針の危うさに気づけた。` : '立ち止まって、方針の危うさに気づけた。');
    regret('一度は危うい方針を出したため、決裁は出直し（追加調査）になった。');
  } else if (risk === 'mitigated') {
    good(held ? `${held}を歯止めの条件にして、被害を抑える形にできた。` : '歯止めの条件を付けて、被害を抑える形にできた。');
    regret('危うさが見えた方針のまま進めるので、火種は残る。取り下げて組み直すのが筋だった。');
  } else if (risk === 'burned') {
    if (src.riskRecheck?.choiceId === 'force') {
      bad('照合で確認できていないと分かっていたのに、延期せず未確認のまま強行した。');
    } else if (src.riskRecheck?.choiceId === 'proceed' && held) {
      bad(`聞けていた${held}と照らし合わせず、危うい方針を押し切った。`);
    } else {
      const sg = joinLabels(ctx.safeguardMissingLabels);
      bad(
        sg
          ? `方針の危うさを示す事実（${sg}）を掘り下げておらず、気づけないまま通した。`
          : '方針の危うさを示す事実を掘り下げておらず、気づけないまま通した。'
      );
    }
  } else if (src.grade === 'perfect') {
    if (ctx.assistName && ev) good(`${ctx.assistName}の助け舟と、${ev}の根拠がかみ合った。`);
    else if (ctx.assistName) good(`${ctx.assistName}の助け舟が決め手になった。`);
    else if (ev) good(`${ev}の根拠と味方の後押しがかみ合った。`);
    else good('根拠と味方の後押しがかみ合い、全面承認まで届いた。');
    regret('なし。この懸念はこの形が理想。');
  } else if (src.grade === 'good') {
    good(ev ? `${ev}で、懸念に正面から答えられた。` : '懸念に正面から答える方針を選べた。');
    regret('大きな穴はなし。満点（完全突破）までは一歩届かなかった。');
  } else if (src.grade === 'conditional_pass') {
    good(ev ? `${ev}で切り返し、話を前に進められた。` : '範囲を絞った提案で、話を前に進められた。');
    if (missing) {
      regret(`選んだ方針の方向性は合っていたが、${missing}の裏付けが足りず条件付きに留まった。`);
      missingShown = true;
    } else {
      regret('選んだ方針（または事前の味方づくり）に一歩踏み込みが足りず、全面的な納得には届かなかった。');
    }
  } else {
    if (ev) good(`${ev}は出せていた。`);
    if (missing) {
      bad(`${missing}の裏付けがないまま、方針を通そうとした。`);
      missingShown = true;
    } else {
      bad('懸念に答える根拠を示せず、納得を得られなかった。');
    }
  }

  const next = nextLine(src, ctx, missingShown);
  // 上の行と同じ文は重ねない
  if (!lines.some((l) => l.text === next)) {
    lines.push({ kind: 'next', label: '次に活かす', text: next });
  }
  return { verdict, lines };
}

/** 進行帯の1行目（例: 🟢 投資の懸念は「好感触」で決着） */
export function verdictBandLine(src: VerdictSource, concernLabel: string): string {
  const v = bossVerdict(src);
  return `${v.mark} ${concernLabel}は「${v.word}」で決着`;
}
