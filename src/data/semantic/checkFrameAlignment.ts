/**
 * 検査 G: スキーマ駆動 `asksSlot` × 軽量NLP 意味フレーム整合検査（ADR-0013 拡張）
 *
 * 目的：
 * 外部モデルやAPIを使わずに0.05秒・100%決定論で、以下の4種類の初見違和感・不自然さを検知する。
 * 1. [frame_mismatch_quality_vs_workflow]
 *    「品質・鮮度のみを喚起する語句（例：「台帳の古さ」）」に、
 *    品質・鮮度もガバナンスも扱わない手順系カードだけが正解になっているケース。
 * 2. [redundant_volume_ask]（スキーマ駆動 `asksSlot` 検査）
 *    「すでに具体的な定量数値（例：「月40時間」「月120件」「7割」「年間4.2億円」）が
 *    明示されている語句」に対して、数値を聞くだけのカード（`asksSlot === 'volume'`）だけが
 *    正解になっている冗長・不自然なケース。
 * 3. [highlight_omits_effective_cue]（ハイライト外キーワード漏れ検知）
 *    発言本文には本命カードが求めるフレーム語（例：「予算」「期限」「ルール」等）があるのに、
 *    ハイライト語句（`phrase`）の外に漏れていて、プレイヤーが本命を連想しにくいケース。
 * 4. [phrase_frame_falls_to_miss]（喚起フレームの `default_miss` 落ち検知）
 *    ハイライト語句が強く喚起するフレームと一致する案件特化カード（初期手札）が、
 *    `effective` / `partial` / `bad` のいずれにも定義されず `default_miss` 落ちしているケース。
 */
import { ALL_COMMON_CARDS } from '@/data/commonCards';
import type { CardInfoSlot, CaseScenario, SkillCard } from '@/types';
import { makeKey, type SemanticCheckResult, type SemanticFinding } from './types';

type SemanticFrame = 'quality' | 'workflow' | 'quantify' | 'budget_deadline' | 'governance' | 'scope_auto';

const FRAME_PATTERNS: Record<SemanticFrame, RegExp> = {
  quality: /(古さ|古い|劣化|不備|バラバラ|スキャン|最新版|品質|鮮度|誤り|食い違|精度|見落とし)/,
  workflow: /(手間|流れ|順番|作業|対応|精算|照合|調べ|探す|回ってくる|行き来|内業|組み直し|手順|現場|高齢化|人が集ま|追われ|書式|明細|型|目視|判定|書き溜め)/,
  quantify: /(件|時間|割|%|半分|ゼロ|頻度|数字|工数|量|本数|枚数|何日|毎回|多い|増える|減ら|限界|負担|手一杯)/,
  budget_deadline: /(予算|費用|コスト|期限|納期|いつまで|ラッシュ|今期|3ヶ月|4ヶ月|来月|スケジュール|承認)/,
  governance: /(機密|NDA|法|基準|税関|通関|監査|権限|制御系|契約|社外秘|セキュリティ|安全|責任|統制|ガイドライン|学習)/,
  scope_auto: /(全自動|自動|AI|ロボット|ドローン|移行|一発|導入|刷新|構想|改革|エコシステム|アジャイル|PoC)/,
};

/** すでに具体的な定量値（規模・件数・時間・金額・割合）が語句内に明示されているパターン */
const EXPLICIT_VOLUME_RE =
  /(?:\d+(?:\.\d+)?\s*(?:件|時間|分|日|名|人|割|%|％|億円|万円|円|台|本|枚|社|店舗|拠点|ライン|玉))|(?:月\d+|週\d+|年\d+)/;

const SLOT_TO_FRAME: Partial<Record<CardInfoSlot, SemanticFrame>> = {
  volume: 'quantify',
  workflow: 'workflow',
  budget_deadline: 'budget_deadline',
  quality_data: 'quality',
  governance: 'governance',
  scope_auto: 'scope_auto',
};

function detectFrames(text: string): Set<SemanticFrame> {
  const frames = new Set<SemanticFrame>();
  for (const [frame, re] of Object.entries(FRAME_PATTERNS) as Array<[SemanticFrame, RegExp]>) {
    if (re.test(text)) frames.add(frame);
  }
  return frames;
}

const COMMON_CARD_MAP = new Map<string, SkillCard>(ALL_COMMON_CARDS.map((c) => [c.id, c]));

export function checkFrameAlignment(scenarios: CaseScenario[]): SemanticCheckResult {
  const findings: SemanticFinding[] = [];
  let totalChecked = 0;

  for (const sc of scenarios) {
    const cardMap = new Map<string, SkillCard>(COMMON_CARD_MAP);
    for (const c of sc.caseCards) cardMap.set(c.id, c);

    for (const stmt of sc.statements) {
      for (const tgt of stmt.targets) {
        totalChecked += 1;
        const effectiveCards = tgt.effectiveCardIds
          .map((cid) => cardMap.get(cid))
          .filter((c): c is SkillCard => Boolean(c));
        if (effectiveCards.length === 0) continue;

        const loc = `${stmt.id}/${tgt.id}`;

        // 検査 G-1: スキーマ駆動「既出数値に対する volume 単体要求」チェック
        // すでに具体的な数値（例: 月40時間・月120件・7割）が語句に明示されているのに、
        // 正解カードがすべて asksSlot === 'volume' だと、プレイヤー視点で「もう数字が出ているのにまた数字を聞く」違和感になる。
        // ※「3つ」「50%削減（目標値）」のような列挙・目標スローガンは除外し、実績の量・工数表現に限定する。
        const hasExplicitMeasuredVolume =
          EXPLICIT_VOLUME_RE.test(tgt.phrase) && !/(?:削減|目標|以内|以下|以上|3つ|2つ|1つ)/.test(tgt.phrase);
        const allEffectiveAreVolumeOnly = effectiveCards.every((c) => c.asksSlot === 'volume');

        if (hasExplicitMeasuredVolume && allEffectiveAreVolumeOnly) {
          findings.push({
            check: 'G',
            code: 'redundant_volume_ask',
            level: 'WARN',
            caseId: sc.id,
            key: makeKey('G', 'redundant_volume_ask', sc.id, loc),
            location: loc,
            message: `対象語句「${tgt.phrase}」にはすでに具体的な定量値が含まれていますが、正解カードが [${tgt.effectiveCardIds.join(', ')}]（asksSlot=volume）のみです。中身・目的・手順など別の切り口を本命にできないか確認してください。`,
          });
        }

        // 検査 G-2: 意味フレーム整合（品質・鮮度のみを喚起する語句 × 手順系カード）
        const phraseFrames = detectFrames(tgt.phrase);
        if (phraseFrames.size === 0) continue;

        const cardFrames = new Set<SemanticFrame>();
        for (const card of effectiveCards) {
          if (card.asksSlot && SLOT_TO_FRAME[card.asksSlot]) {
            cardFrames.add(SLOT_TO_FRAME[card.asksSlot]!);
          }
          const cardText = `${card.name} ${card.actionPreview} ${card.shortName ?? ''}`;
          for (const f of detectFrames(cardText)) cardFrames.add(f);
        }
        if (cardFrames.size === 0) continue;

        const isPureQualityPhrase =
          phraseFrames.has('quality') &&
          !phraseFrames.has('workflow') &&
          !phraseFrames.has('quantify') &&
          !phraseFrames.has('governance') &&
          !phraseFrames.has('scope_auto');

        if (isPureQualityPhrase && !cardFrames.has('quality') && !cardFrames.has('governance')) {
          findings.push({
            check: 'G',
            code: 'frame_mismatch_quality_vs_workflow',
            level: 'WARN',
            caseId: sc.id,
            key: makeKey('G', 'frame_mismatch_quality_vs_workflow', sc.id, loc),
            location: loc,
            message: `対象語句「${tgt.phrase}」は品質・鮮度フレームを喚起しますが、正解カード [${tgt.effectiveCardIds.join(', ')}] は別のフレーム（${[...cardFrames].join('/')}）です。語句に作業・手間等の手がかりを含めるかカードを見直してください。`,
          });
        }

        // 検査 G-3: ハイライト外キーワード漏れ検知
        // 発言本文には本命カードの主フレーム（budget_deadline / quality / governance）の具体的な手がかりがあるのに、
        // ハイライト語句（phrase）にはその語が入っておらず、別フレームの語だけが光っている場合、
        // プレイヤーは光っている語から別カードを連想しやすい。
        // ※ quantify（数字を聞く）は抽象スローガン（「抜本改革」「後回しの本業」）を定量化する王道があるため対象外。
        const EXPLICIT_CUE_FRAMES = new Set<SemanticFrame>(['budget_deadline', 'quality', 'governance']);
        const stmtFrames = detectFrames(stmt.text);
        const primaryEffectiveSlots = effectiveCards
          .map((c) => (c.asksSlot ? SLOT_TO_FRAME[c.asksSlot] : undefined))
          .filter((f): f is SemanticFrame => Boolean(f));
        const missingHighlightFrames = [...new Set(primaryEffectiveSlots)].filter(
          (f) => EXPLICIT_CUE_FRAMES.has(f) && stmtFrames.has(f) && !phraseFrames.has(f)
        );
        const phraseHasAnyEffectiveFrame = primaryEffectiveSlots.some((f) => phraseFrames.has(f));
        if (missingHighlightFrames.length > 0 && !phraseHasAnyEffectiveFrame) {
          findings.push({
            check: 'G',
            code: 'highlight_omits_effective_cue',
            level: 'WARN',
            caseId: sc.id,
            key: makeKey('G', 'highlight_omits_effective_cue', sc.id, loc),
            location: loc,
            message: `発言本文には本命フレーム（${missingHighlightFrames.join('/')}）の手がかりがありますが、ハイライト語句「${tgt.phrase}」には含まれていません（喚起フレーム: ${[...phraseFrames].join('/')}）。ハイライト範囲を見直してください。`,
          });
        }

        // 検査 G-4: ハイライト喚起フレームに一致する初期特化カードの default_miss 落ち検知
        // 「光っている語句が明確に喚起するフレーム」と asksSlot が一致する初期手札の特化カードが、
        // effective / partial / bad / reactions のいずれにも無いと、自然な質問が理不尽に default_miss 落ちする。
        const coveredIds = new Set<string>([
          ...tgt.effectiveCardIds,
          ...(tgt.partialCardIds ?? []),
          ...(tgt.badCardIds ?? []),
          ...Object.keys(tgt.reactions),
        ]);
        const globalCardIds = new Set((sc.globalCardActions ?? []).map((a) => a.cardId));
        const openingCaseCards = sc.caseCards.filter(
          (c) => !c.inspireWhen && !globalCardIds.has(c.id) && c.riskLevel !== 'high'
        );
        for (const card of openingCaseCards) {
          if (coveredIds.has(card.id)) continue;
          const slotFrame = card.asksSlot ? SLOT_TO_FRAME[card.asksSlot] : undefined;
          if (!slotFrame || !phraseFrames.has(slotFrame)) continue;
          // 既に本命と同じフレームなら役割被りの可能性が高いためスキップせず警告対象にする
          findings.push({
            check: 'G',
            code: 'phrase_frame_falls_to_miss',
            level: 'WARN',
            caseId: sc.id,
            key: makeKey('G', 'phrase_frame_falls_to_miss', sc.id, `${loc}:${card.id}`),
            location: `${loc}/${card.id}`,
            message: `対象語句「${tgt.phrase}」は ${slotFrame} フレームを喚起しますが、初期特化カード「${card.name}」（${card.id}）が effective/partial/bad のいずれにも無く default_miss 落ちします。ハイライト語句を絞るか、partial 反応を追加してください。`,
          });
        }
      }
    }
  }

  return {
    findings,
    coverage: [
      {
        check: 'G',
        label: '意味フレーム整合',
        examined: totalChecked,
        total: totalChecked,
        note: 'スキーマ駆動 asksSlot（既出数値の重複質問）× 語句意味フレーム整合',
      },
    ],
  };
}
