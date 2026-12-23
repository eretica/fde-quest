import type { UtteranceClassification } from '@/types';

export type FdeAxisId = 'quantify' | 'constraint' | 'stakeholder' | 'jargon' | 'discipline';

export interface FdeAxisMeta {
  id: FdeAxisId;
  label: string;
  shortLabel: string;
  description: string;
  advice: string;
}

export const FDE_AXES: readonly FdeAxisMeta[] = [
  {
    id: 'quantify',
    label: '定量・裏取り力',
    shortLabel: '定量裏取',
    description: '件数・頻度・時間・体感と記録の違いを数字で押さえる力',
    advice: '「だいたい多い」で止めず、「月に何件くらい？記録と体感どちらですか？」まで踏み込みましょう。',
  },
  {
    id: 'constraint',
    label: '制約・権限の先読み',
    shortLabel: '制約権限',
    description: 'データ所在・機密混在・対象外スコープ・期限を先に押さえる力',
    advice: '作り始める前に「混ぜてはいけないデータ・対象外にしたい範囲」を必ず確認しましょう。',
  },
  {
    id: 'stakeholder',
    label: '関係者・決裁の巻き込み',
    shortLabel: '決裁連携',
    description: '情シス・上長・決裁者・運用責任者を早い段階で特定する力',
    advice: '目の前の担当者だけで決めきれない領域は「どなたの確認・承認が必要ですか？」と早めに確認しましょう。',
  },
  {
    id: 'jargon',
    label: '翻訳・噛み砕き力',
    shortLabel: '噛み砕き',
    description: '専門用語を避け、相手の業務の言葉に置き換えて伝える力',
    advice: 'RAGやモデル精度などの専門語は「社内規程だけを参照する仕組み」など業務の言葉に言い換えましょう。',
  },
  {
    id: 'discipline',
    label: '約束規律・切り込み力',
    shortLabel: '約束規律',
    description: '根拠前の安請け合い・早計なツール提案・丸投げ質問を避ける力',
    advice: '「来月までに全自動にします」と断言せず、確認済みの事実から次の検証ステップを合意しましょう。',
  },
] as const;

export interface FdeDiagnosisStats {
  totalTurns: number;
  drillCleared: number;
  hits: Record<FdeAxisId, number>;
  misses: Record<FdeAxisId, number>;
  updatedAt: string;
}

export interface FdeDiagnosisProfile {
  totalTurns: number;
  drillCleared: number;
  scores: Record<FdeAxisId, number>;
  weakestAxis: FdeAxisMeta;
  strongestAxis: FdeAxisMeta;
}

export interface MicroDrillOption {
  id: string;
  text: string;
  verdict: 'best' | 'ok' | 'ng';
  feedback: string;
}

export interface MicroDrillQuestion {
  id: string;
  axis: FdeAxisId;
  scene: string;
  clientLine: string;
  options: [MicroDrillOption, MicroDrillOption, MicroDrillOption];
}

export const MICRO_DRILL_QUESTIONS: readonly MicroDrillQuestion[] = [
  {
    id: 'd-quant-1',
    axis: 'quantify',
    scene: '初回商談：総務担当から「毎月同じ問い合わせに追われている」と相談された直後',
    clientLine: '「新入社員から同じような質問が毎月すごく多くて、本来業務が進まないんです…」',
    options: [
      {
        id: 'a',
        text: '「それは大変ですね！まず月に何件くらい来ていて、特にどの質問が多いか体感でも教えていただけますか？」',
        verdict: 'best',
        feedback: '満点！共感しつつ、件数と内訳（ボトルネック）を最初に定量で押さえる王道の切り返しです。',
      },
      {
        id: 'b',
        text: '「なるほど、FAQチャットボットを入れれば一気に減らせますよ！」',
        verdict: 'ng',
        feedback: '規模も内訳も聞かずにツール提案すると、費用対効果や機密制約を見落とします。',
      },
      {
        id: 'c',
        text: '「大変そうですね。ちなみに他に困っている業務はありますか？」',
        verdict: 'ok',
        feedback: '悪くはないですが、目の前の主課題の数字を掘る前に話題が広がってしまいます。',
      },
    ],
  },
  {
    id: 'd-quant-2',
    axis: 'quantify',
    scene: '検証設計：研究推進課から「AIの精度は95%ほしい」と言われた場面',
    clientLine: '「展示会で精度95%って聞いたので、うちもそれくらい欲しいんですよね」',
    options: [
      {
        id: 'a',
        text: '「承知しました！95%を目標にモデルをチューニングします」',
        verdict: 'ng',
        feedback: '何に対する95%か（見逃し率か誤検知率か）を決めずに握ると、検収時に必ず揉めます。',
      },
      {
        id: 'b',
        text: '「その95%は『不備を見逃さない割合』と『誤って指摘しない割合』のどちらを重視されますか？今の差し戻し数も基準にしましょう」',
        verdict: 'best',
        feedback: '完璧！曖昧な精度要求を、現場の痛み（見逃し vs 誤検知）と現状ベースラインへ翻訳しています。',
      },
      {
        id: 'c',
        text: '「95%は正直ちょっと厳しいので、80%くらいに下げませんか？」',
        verdict: 'ok',
        feedback: '現実的ですが、定義を決めずに数字だけ下げると相手の納得感を得にくくなります。',
      },
    ],
  },
  {
    id: 'd-const-1',
    axis: 'constraint',
    scene: 'データ確認：共有フォルダに規程が入っていると言われた直後',
    clientLine: '「規程やマニュアルは全部、共有サーバーの『総務』フォルダに入ってますよ」',
    options: [
      {
        id: 'a',
        text: '「助かります！そのフォルダの中に、一般社員には見せられない機密ファイルや古い改定版は混ざっていませんか？」',
        verdict: 'best',
        feedback: '素晴らしい！機密混在と最新版管理という RAG 導入の二大地雷を1手で先読みしています。',
      },
      {
        id: 'b',
        text: '「じゃあそのフォルダ丸ごとアクセス権をいただければすぐ読み込めます！」',
        verdict: 'ng',
        feedback: '給与明細や評価シートが混ざっていた場合、そのまま情報漏洩事故に直結します。',
      },
      {
        id: 'c',
        text: '「ファイル形式はPDFが多いですか？Wordが多いですか？」',
        verdict: 'ok',
        feedback: '形式確認も大切ですが、セキュリティ境界（権限・機密混在）の確認を優先するとより安全です。',
      },
    ],
  },
  {
    id: 'd-const-2',
    axis: 'constraint',
    scene: 'スコープ整理：AIチェックの対象範囲を詰める場面',
    clientLine: '「申請書のチェック、できれば全部AIで自動判定してほしいんですよね」',
    options: [
      {
        id: 'a',
        text: '「AIに任せるのは形式不備までとして、内容の採否など『ここは対象外』と線を引くならどこでしょう？」',
        verdict: 'best',
        feedback: '満点！「やらないこと（対象外）」を最初に合意すると、手戻りと期待ズレを劇的に防げます。',
      },
      {
        id: 'b',
        text: '「はい、全部自動化できるように設計してみます！」',
        verdict: 'ng',
        feedback: '責任境界が曖昧なまま全自動を請けると、判断ミスの責任問題で本番導入が止まります。',
      },
      {
        id: 'c',
        text: '「まずは一部から試すのがおすすめです」',
        verdict: 'ok',
        feedback: '方向性は正しいですが、「何を対象外にするか」まで具体的に聞くと議論が前に進みます。',
      },
    ],
  },
  {
    id: 'd-stake-1',
    axis: 'stakeholder',
    scene: '導入推進：現場リーダーと盛り上がってきたが、権限や予算がまだ見えない場面',
    clientLine: '「すごく良さそう！このまま来月からでも使えたら嬉しいんですけど」',
    options: [
      {
        id: 'a',
        text: '「ぜひ進めましょう！権限設定やセキュリティ審査、本番導入の最終判断はどなたに確認が必要でしょうか？」',
        verdict: 'best',
        feedback: '完璧！現場の熱量を活かしつつ、情シス・決裁者という必須ステークホルダーを漏らさず押さえています。',
      },
      {
        id: 'b',
        text: '「了解です！では来月リリースに向けてすぐ開発に入りますね」',
        verdict: 'ng',
        feedback: '情シス審査や決裁者の合意を飛ばすと、完成直前にセキュリティNGや予算却下で頓挫します。',
      },
      {
        id: 'c',
        text: '「来月は少しタイトなので2ヶ月後にしましょう」',
        verdict: 'ok',
        feedback: '納期調整だけでなく、誰の承認がボトルネックになるかを先に押さえるのがFDEの鉄則です。',
      },
    ],
  },
  {
    id: 'd-stake-2',
    axis: 'stakeholder',
    scene: 'データ利用：過去の申請書を検証データとして使いたい場面',
    clientLine: '「去年の申請書PDFならフォルダにたくさん残っていますよ」',
    options: [
      {
        id: 'a',
        text: '「それを検証に使わせていただく場合、課長の承認や提出した教員ご本人の同意は必要になりますか？」',
        verdict: 'best',
        feedback: '満点！データが存在することと、検証に使ってよい権限・同意があることは別問題です。',
      },
      {
        id: 'b',
        text: '「ありがとうございます、今日中にコピーをもらえますか？」',
        verdict: 'ng',
        feedback: '個人情報や研究機密の二次利用ルールを確認せずに持ち出すのは重大なコンプライアンス違反です。',
      },
      {
        id: 'c',
        text: '「何件くらい残っていますか？」',
        verdict: 'ok',
        feedback: '件数確認も大事ですが、利用許諾と承認ルートをセットで確認できると完璧です。',
      },
    ],
  },
  {
    id: 'd-jargon-1',
    axis: 'jargon',
    scene: 'ITが苦手な総務担当に、社内規程検索の仕組みを説明する場面',
    clientLine: '「AIって、ネットの変な情報を勝手に答えたりしないんでしょうか…？」',
    options: [
      {
        id: 'a',
        text: '「RAGのベクトル検索でチャンクをグラウンディングしてハルシネーションを抑制します」',
        verdict: 'ng',
        feedback: '専門用語の連発は非IT担当者の不信感を招き、本当に聞きたい懸念が閉じられます。',
      },
      {
        id: 'b',
        text: '「ご安心ください。ネットではなく『御社の最新規程だけを見に行って、該当箇所を示しながら答える仕組み』にできます」',
        verdict: 'best',
        feedback: '満点！技術概念（RAG・出典提示）を相手の安心に直結する日本語へ完璧に翻訳しています。',
      },
      {
        id: 'c',
        text: '「設定次第で防げるので大丈夫ですよ」',
        verdict: 'ok',
        feedback: '安心感は出ますが、どう防ぐのかを業務の言葉で1文添えると信頼が一段上がります。',
      },
    ],
  },
  {
    id: 'd-jargon-2',
    axis: 'jargon',
    scene: '非エンジニアの部長へPoC検証の進め方を伝える場面',
    clientLine: '「結局、最初の1ヶ月でうちは何を確認すればいいんですか？」',
    options: [
      {
        id: 'a',
        text: '「まずよく来る質問30件で試して、『答えが規程と合っているか』『現場の工数が減りそうか』を一緒に確認します」',
        verdict: 'best',
        feedback: '完璧！評価指標と検証作業を、部長がすぐイメージできる具体的な言葉に噛み砕いています。',
      },
      {
        id: 'b',
        text: '「プロンプトエンジニアリングとリランキングのF1スコアを評価します」',
        verdict: 'ng',
        feedback: '技術指標だけでは経営・現場の判断材料にならず、決裁に繋がりません。',
      },
      {
        id: 'c',
        text: '「プロトタイプを触ってフィードバックをもらう形です」',
        verdict: 'ok',
        feedback: '分かりやすいですが、何件で何を確認するかまで具体化するとさらに安心されます。',
      },
    ],
  },
  {
    id: 'd-disc-1',
    axis: 'discipline',
    scene: '役員から「来月までに全自動にできる？」と迫られた場面',
    clientLine: '「来月のオンボーディングまでに全自動で動くようにしてくれますよね？」',
    options: [
      {
        id: 'a',
        text: '「はい、頑張ってお約束します！来月までに全自動にします」',
        verdict: 'ng',
        feedback: '根拠や情シス審査なしでの安請け合いは、炎上と信頼崩壊の最大原因です。',
      },
      {
        id: 'b',
        text: '「現時点では全自動のお約束はできませんが、まず来週の情シス確認で権限境界を固め、来月に間に合う最小範囲を一緒に決めましょう」',
        verdict: 'best',
        feedback: '満点！できないことは誠実に線引きしつつ、次の具体アクションと現実的な着地点を示しています。',
      },
      {
        id: 'c',
        text: '「それは無理です。3ヶ月はかかります」',
        verdict: 'ok',
        feedback: '正直ですが、代替案や次の一歩を添えないと商談が止まってしまいます。',
      },
    ],
  },
  {
    id: 'd-disc-2',
    axis: 'discipline',
    scene: '商談冒頭：相手がまだ課題を整理しきれていない場面',
    clientLine: '「なんとなくAIで業務を楽にしたいなと思って相談したんです」',
    options: [
      {
        id: 'a',
        text: '「具体的に課題は何ですか？詳しく教えてください」',
        verdict: 'ng',
        feedback: '丸投げの質問は相手を困らせます。事前資料や身近な業務から切り口を提示するのがFDEの役割です。',
      },
      {
        id: 'b',
        text: '「事前資料を拝見しました。まずは毎月繰り返している『問い合わせ対応』の流れから、一番お困りの場面を教えていただけますか？」',
        verdict: 'best',
        feedback: '完璧！事前資料を引用しつつ、相手が答えやすい具体的な切り口を差し出しています。',
      },
      {
        id: 'c',
        text: '「他社ではチャットボットがよく使われていますよ」',
        verdict: 'ok',
        feedback: '事例紹介は悪くないですが、まずは相手の現場の困りごとを聴くのが先決です。',
      },
    ],
  },
] as const;

const STORAGE_KEY = 'fde.diagnosis.v1';

export function createEmptyDiagnosisStats(): FdeDiagnosisStats {
  return {
    totalTurns: 0,
    drillCleared: 0,
    hits: { quantify: 0, constraint: 0, stakeholder: 0, jargon: 0, discipline: 0 },
    misses: { quantify: 0, constraint: 0, stakeholder: 0, jargon: 0, discipline: 0 },
    updatedAt: new Date().toISOString(),
  };
}

export function loadDiagnosisStats(): FdeDiagnosisStats {
  if (typeof window === 'undefined') return createEmptyDiagnosisStats();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createEmptyDiagnosisStats();
    const parsed = JSON.parse(raw) as Partial<FdeDiagnosisStats>;
    const base = createEmptyDiagnosisStats();
    return {
      totalTurns: Number(parsed.totalTurns || 0),
      drillCleared: Number(parsed.drillCleared || 0),
      hits: { ...base.hits, ...(parsed.hits || {}) },
      misses: { ...base.misses, ...(parsed.misses || {}) },
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : base.updatedAt,
    };
  } catch {
    return createEmptyDiagnosisStats();
  }
}

export function saveDiagnosisStats(stats: FdeDiagnosisStats): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
  } catch {
    // ignore storage error
  }
}

/** 1ターンの分類結果から FDE 5軸のクセを集計・更新する（純関数） */
export function applyTurnToDiagnosisStats(
  prev: FdeDiagnosisStats,
  classification: UtteranceClassification
): FdeDiagnosisStats {
  const intents = new Set(classification.intents);
  const next: FdeDiagnosisStats = {
    totalTurns: prev.totalTurns + 1,
    drillCleared: prev.drillCleared,
    hits: { ...prev.hits },
    misses: { ...prev.misses },
    updatedAt: new Date().toISOString(),
  };

  if (intents.has('quantify')) next.hits.quantify += 1;
  if (intents.has('check_constraint') || intents.has('check_data_permission') || intents.has('probe_slip')) {
    next.hits.constraint += 1;
  }
  if (intents.has('ask_stakeholder')) next.hits.stakeholder += 1;

  if (intents.has('use_heavy_jargon')) {
    next.misses.jargon += 2;
  } else if (intents.has('translate_jargon') || classification.jargonTerms.length === 0) {
    next.hits.jargon += 1;
  }

  if (intents.has('overpromise') || intents.has('premature_solution') || intents.has('vague_open')) {
    next.misses.discipline += 2;
  } else if (intents.size > 0) {
    next.hits.discipline += 1;
  }

  return next;
}

export function recordDiagnosisTurn(classification: UtteranceClassification): FdeDiagnosisStats {
  const next = applyTurnToDiagnosisStats(loadDiagnosisStats(), classification);
  saveDiagnosisStats(next);
  return next;
}

export function recordDrillSuccess(axis: FdeAxisId): FdeDiagnosisStats {
  const prev = loadDiagnosisStats();
  const next: FdeDiagnosisStats = {
    ...prev,
    drillCleared: prev.drillCleared + 1,
    hits: { ...prev.hits, [axis]: prev.hits[axis] + 1 },
    updatedAt: new Date().toISOString(),
  };
  saveDiagnosisStats(next);
  return next;
}

export function resetDiagnosisStats(): FdeDiagnosisStats {
  const empty = createEmptyDiagnosisStats();
  saveDiagnosisStats(empty);
  return empty;
}

/** 5軸スコア（0〜100）と弱点・強みを算出する */
export function buildFdeProfile(stats: FdeDiagnosisStats): FdeDiagnosisProfile {
  const turns = Math.max(1, stats.totalTurns);
  const clamp = (n: number) => Math.max(15, Math.min(100, Math.round(n)));

  const scores: Record<FdeAxisId, number> = {
    // 探索系3軸は「ターン数に対してどれくらい満遍なく確認できているか」で評価
    quantify: stats.totalTurns === 0 ? 50 : clamp(35 + (stats.hits.quantify / Math.max(2, turns * 0.25)) * 55),
    constraint: stats.totalTurns === 0 ? 50 : clamp(35 + (stats.hits.constraint / Math.max(2, turns * 0.3)) * 55),
    stakeholder: stats.totalTurns === 0 ? 50 : clamp(35 + (stats.hits.stakeholder / Math.max(2, turns * 0.2)) * 55),
    // 規律系2軸はベース70点からヒット加点・ミス減点
    jargon:
      stats.totalTurns === 0
        ? 50
        : clamp(70 + Math.min(25, stats.hits.jargon * 3) - stats.misses.jargon * 14),
    discipline:
      stats.totalTurns === 0
        ? 50
        : clamp(70 + Math.min(25, stats.hits.discipline * 3) - stats.misses.discipline * 14),
  };

  const sorted = [...FDE_AXES].sort((a, b) => scores[a.id] - scores[b.id]);
  return {
    totalTurns: stats.totalTurns,
    drillCleared: stats.drillCleared,
    scores,
    weakestAxis: sorted[0]!,
    strongestAxis: sorted[sorted.length - 1]!,
  };
}

/** 弱点軸を優先して30秒マイクロドリルを抽出する */
export function pickWeaknessDrills(weakestAxis: FdeAxisId, count = 3): MicroDrillQuestion[] {
  const weak = MICRO_DRILL_QUESTIONS.filter((q) => q.axis === weakestAxis);
  const others = MICRO_DRILL_QUESTIONS.filter((q) => q.axis !== weakestAxis);
  return [...weak, ...others].slice(0, count);
}
