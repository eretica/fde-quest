/**
 * 検査 G: 軽量NLP 意味フレーム×隣接ペア整合検査（ADR-0013 拡張）
 *
 * 目的：
 * 外部モデルやAPIを使わずに0.05秒・100%決定論で、
 * 「光る対象語句（phrase）が喚起する意味フレーム（品質・鮮度 / 予算・期限 など）」と
 * 「正解カード（effectiveCardIds）が扱う意味フレーム（手順・流れ / 数値・頻度 など）」の
 * 強いミスマッチ（例：「台帳の古さ」に「手続きの流れ」だけ要求される）を検知する。
 */
import { ALL_COMMON_CARDS } from '@/data/commonCards';
import type { CaseScenario, SkillCard } from '@/types';
import { makeKey, type SemanticCheckResult, type SemanticFinding } from './types';

type SemanticFrame = 'quality' | 'workflow' | 'quantify' | 'budget_deadline' | 'governance' | 'scope_auto';

const FRAME_PATTERNS: Record<SemanticFrame, RegExp> = {
  quality: /(古さ|古い|劣化|不備|バラバラ|スキャン|最新版|品質|鮮度|誤り|食い違|精度|見落とし)/,
  workflow: /(手間|流れ|順番|作業|対応|精算|照合|調べ|探す|回ってくる|行き来|内業|組み直し|手順|現場|高齢化|人が集ま|追われ|書式|明細|型)/,
  quantify: /(件|時間|割|%|半分|ゼロ|頻度|数字|工数|量|本数|枚数|何日|毎回|多い|増える|減ら|限界|負担)/,
  budget_deadline: /(予算|費用|コスト|期限|納期|いつまで|ラッシュ|今期|3ヶ月|4ヶ月|スケジュール|承認)/,
  governance: /(機密|NDA|法|基準|税関|通関|監査|権限|制御系|契約|社外秘|セキュリティ|安全|責任|統制|ガイドライン|学習)/,
  scope_auto: /(全自動|自動|AI|ロボット|ドローン|移行|一発|導入|刷新|構想|改革|エコシステム|アジャイル|PoC)/,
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
        const phraseFrames = detectFrames(tgt.phrase);
        if (phraseFrames.size === 0) continue;

        // 正解カード群のテキスト（名前＋actionPreview）から意味フレームを抽出
        const cardFrames = new Set<SemanticFrame>();
        for (const cid of tgt.effectiveCardIds) {
          const card = cardMap.get(cid);
          if (!card) continue;
          const cardText = `${card.name} ${card.actionPreview} ${card.shortName ?? ''}`;
          for (const f of detectFrames(cardText)) cardFrames.add(f);
        }
        if (cardFrames.size === 0) continue;

        // 特に初見違和感が強い「品質・鮮度のみを喚起する語句」に「品質・鮮度もデータ確認も含まない手順カード」が当てられているケースを検知
        const isPureQualityPhrase =
          phraseFrames.has('quality') &&
          !phraseFrames.has('workflow') &&
          !phraseFrames.has('quantify') &&
          !phraseFrames.has('governance') &&
          !phraseFrames.has('scope_auto');

        if (isPureQualityPhrase && !cardFrames.has('quality') && !cardFrames.has('governance')) {
          const loc = `${stmt.id}/${tgt.id}`;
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
        note: '軽量NLP（語句フレーム×正解カードフレームの隣接ペア整合）',
      },
    ],
  };
}
