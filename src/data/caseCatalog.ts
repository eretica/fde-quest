import { useEffect, useState } from 'react';
import { COMMON_CARDS_BY_ID } from './commonCards';
import type { CaseScenario, SkillCard } from '@/types';

export interface CaseCatalogItem {
  id: string;
  stageNumber: number;
  difficulty: 1 | 2 | 3;
  maxAp: number;
  initialTrust: number;
  title: string;
  subtitle: string;
  totalPanels: number;
  landmineCount: number;
  brief: {
    caseCode: string;
    industry: string;
    clientName: string;
    meetingGoal: string;
    budgetHint: string;
    deadlineHint: string;
  };
}

/** タイトル画面・案件一覧用の軽量メタデータ（全11案件・初回バンドルに本文を含めない） */
export const CASE_CATALOG: readonly CaseCatalogItem[] = [
  {
    "id": "case00_tutorial",
    "stageNumber": 1,
    "difficulty": 1,
    "maxAp": 8,
    "initialTrust": 70,
    "title": "「社内FAQチャットボットを作りたい」",
    "subtitle": "【チュートリアル】優秀な情シスと学ぶ、FDEの基本4ステップ",
    "totalPanels": 5,
    "landmineCount": 1,
    "brief": {
      "caseCode": "CASE-01",
      "industry": "成長中のBtoB SaaS企業（チュートリアル案件）",
      "clientName": "クラウドリーフ株式会社（従業員220名）",
      "meetingGoal": "協力的な担当者から基本要件4つ＋隠れた地雷1つをスッキリ発掘し、FDEの基本フロー（ヒアリング→最終決裁会議での合意形成）を体感せよ！",
      "budgetHint": "まずは小さく始めたい（予算枠は商談で確認）",
      "deadlineHint": "来月の新入社員オンボーディングまでに間に合わせたい"
    }
  },
  {
    "id": "case01",
    "stageNumber": 2,
    "difficulty": 1,
    "maxAp": 9,
    "initialTrust": 55,
    "title": "「見積業務にAIを入れたい」",
    "subtitle": "町工場DXの真実 — 10年分のフォルダの奥に潜むもの",
    "totalPanels": 7,
    "landmineCount": 3,
    "brief": {
      "caseCode": "CASE-02",
      "industry": "中堅部品製造業（特注金属加工）",
      "clientName": "三栄精密工業株式会社（従業員180名）",
      "meetingGoal": "「AIで自動見積」の裏にある本当のボトルネック・データ実態・現場の本音を引き出し、来月末の役員会に間に合う現実的MVPを提案せよ！",
      "budgetHint": "未定（来月末の役員会で社長にデモを見せたい）",
      "deadlineHint": "来月末の役員会までに動くものを"
    }
  },
  {
    "id": "case02",
    "stageNumber": 3,
    "difficulty": 3,
    "maxAp": 11,
    "initialTrust": 45,
    "title": "「次世代AIコールセンター構想」",
    "subtitle": "縦割り組織とPoCの墓場 — 全社展開の罠を突破せよ",
    "totalPanels": 8,
    "landmineCount": 4,
    "brief": {
      "caseCode": "CASE-03",
      "industry": "大手金融・生命保険（エンタープライズ）",
      "clientName": "あおば生命保険株式会社（従業員4,200名）",
      "meetingGoal": "技術・法務・組織・目標設定のどこに地雷が潜んでいるかを解き明かし、「PoCの墓場」を脱出する突破口を提案せよ！",
      "budgetHint": "本予算化前（CFOのGo判断を引き出せる現実案が必要）",
      "deadlineHint": "今期中に本番パイロット稼働→3ヶ月後に全社展開したい"
    }
  },
  {
    "id": "case03_retail_forecast",
    "stageNumber": 4,
    "difficulty": 3,
    "maxAp": 10,
    "initialTrust": 50,
    "title": "「需要予測AIで自動発注したい」",
    "subtitle": "食品スーパーチェーンの廃棄ロス削減 — POSデータの罠と現場発注の責任",
    "totalPanels": 7,
    "landmineCount": 3,
    "brief": {
      "caseCode": "CASE-04",
      "industry": "地域密着型 食品スーパーチェーン（小売）",
      "clientName": "株式会社フレッシュマート東都（52店舗・従業員1,800名）",
      "meetingGoal": "「AIで全自動」という本部の構想の裏にある、データ・システム・現場の実態と制約を聞き出し、店長も情シスも専務も納得する現実的な進め方を提案せよ！",
      "budgetHint": "経営会議では未精査（効果が見えれば追加投資を検討）",
      "deadlineHint": "今期中に効果を示したい（具体的な期間は商談で相談）"
    }
  },
  {
    "id": "case04_buzzword_corp",
    "stageNumber": 5,
    "difficulty": 2,
    "maxAp": 9,
    "initialTrust": 55,
    "title": "「全社DXでAI×RAGエコシステムをアジャイルに」",
    "subtitle": "横文字だらけの意識高い系商談 — バズワードを日本語に翻訳せよ！",
    "totalPanels": 7,
    "landmineCount": 3,
    "brief": {
      "caseCode": "CASE-05",
      "industry": "急成長IT・マーケティング事業会社",
      "clientName": "株式会社ネクストビジョン（従業員340名）",
      "meetingGoal": "横文字の奥にある「本当は誰が何をしている作業なのか」を日本語に翻訳し、限られた期間と予算の中で勝てる現実的MVPを提案せよ！",
      "budgetHint": "未定（経営会議向けに調整中）",
      "deadlineHint": "来月末を目標（詳細は未定）"
    }
  },
  {
    "id": "case05_land_infra",
    "stageNumber": 6,
    "difficulty": 2,
    "maxAp": 9,
    "initialTrust": 45,
    "title": "「ドローン×AIで橋梁・トンネル点検を全自動化したい！」",
    "subtitle": "老朽化インフラの保全DX — 『全自動化』の中身を現場の言葉で確かめろ！",
    "totalPanels": 6,
    "landmineCount": 2,
    "brief": {
      "caseCode": "CASE-06",
      "industry": "高速道路・橋梁の保全管理（陸上インフラ）",
      "clientName": "関東ハイウェイ保全株式会社（従業員620名）",
      "meetingGoal": "「全自動化」の奥にある、点検現場の本当の負担と、構想が成り立つための条件を確かめ、今年度の枠で実行できる現実的MVPを提案せよ！",
      "budgetHint": "今年度の枠あり（金額・対象範囲は要確認）",
      "deadlineHint": "今年度中に成果を示したい（詳細は未定）"
    }
  },
  {
    "id": "case06_factory_ops",
    "stageNumber": 7,
    "difficulty": 3,
    "maxAp": 10,
    "initialTrust": 45,
    "title": "「全ラインにIoTとAIで、予知保全も生産計画も全自動に」",
    "subtitle": "止まるのは故障だけじゃない？ レガシー制御の壁と稼働ロスの真因を見抜け！",
    "totalPanels": 6,
    "landmineCount": 2,
    "brief": {
      "caseCode": "CASE-07",
      "industry": "精密部品製造（切削・プレス）",
      "clientName": "東海プレシジョン工業株式会社（従業員620名）",
      "meetingGoal": "「全自動」の掛け声の裏にある本当の稼働ロスと、制御系・データ・予算の現実を掘り起こせ！ そのうえで現場・設備・推進室を味方につけ、3ヶ月で測れる現実的MVPを取締役の決裁まで通せ！",
      "budgetHint": "未定（来年度の設備投資枠で調整中）",
      "deadlineHint": "3ヶ月で形にしたい（詳細は未定）"
    }
  },
  {
    "id": "case07_maritime_logistics",
    "stageNumber": 8,
    "difficulty": 3,
    "maxAp": 10,
    "initialTrust": 50,
    "title": "「AIで配船・航路・通関を丸ごと自動化し、港湾遅延をゼロに」",
    "subtitle": "外航コンテナ輸送の現場 — 自動化してはいけない境界線を見極めよ！",
    "totalPanels": 6,
    "landmineCount": 2,
    "brief": {
      "caseCode": "CASE-08",
      "industry": "外航コンテナ海運・国際フォワーディング",
      "clientName": "パシフィック・ライン海運株式会社（従業員1,800名）",
      "meetingGoal": "「全自動で遅延ゼロ」という看板の奥で、本当に収益と工数を削っている作業と、AIに任せてはいけない境界線を見極め、今期中に効果を測れる現実的MVPを提案せよ！",
      "budgetHint": "全体予算は未定（経営会議向けに調整中）",
      "deadlineHint": "今期中に成果を見せたい（詳細は未定）"
    }
  },
  {
    "id": "case08_realestate_migration",
    "stageNumber": 9,
    "difficulty": 3,
    "maxAp": 10,
    "initialTrust": 50,
    "title": "「契約書PDFをAIに読ませて、台帳移行を一発で」",
    "subtitle": "賃貸住宅の管理会社 — 今の契約条件はどの書類で決まるのかを見極めよ！",
    "totalPanels": 6,
    "landmineCount": 2,
    "brief": {
      "caseCode": "CASE-09",
      "industry": "賃貸住宅の管理（PM業務・サブリース）",
      "clientName": "みなと住宅管理株式会社（管理戸数 約12,000戸）",
      "meetingGoal": "「PDFをAIに読ませて一発移行」という楽観の奥で、今の契約条件がどの書類の組み合わせで決まるのか（正本と変更の履歴）と、型の違う例外の契約がどこにあるのかを見極め、請求や精算を止めずに効果を測れる現実的MVPを提案せよ！",
      "budgetHint": "移行全体の予算は未定（システム切替の費用と合わせて調整中）",
      "deadlineHint": "来月には旧台帳を止めたい（詳細は未定）"
    }
  },
  {
    "id": "case09_telecom_billing",
    "stageNumber": 10,
    "difficulty": 3,
    "maxAp": 10,
    "initialTrust": 50,
    "title": "「AIで請求の照合も修正も全自動にして、締めを早めたい」",
    "subtitle": "MVNOの請求締めの現場 — 再送と修正記録の落とし穴を見極めよ！",
    "totalPanels": 6,
    "landmineCount": 2,
    "brief": {
      "caseCode": "CASE-10",
      "industry": "MVNO（回線再販・格安SIM）",
      "clientName": "ソラミチ・モバイル株式会社（従業員420名）",
      "meetingGoal": "「照合も修正もAIで全自動」という看板の奥で、本当に締めを遅らせている作業と、AIに任せてはいけない境界線を見極め、数回の締めで効果を測れる現実的MVPを提案せよ！",
      "budgetHint": "予算は部長と相談中（金額は未定）",
      "deadlineHint": "来月の締めから使い始めたい（詳細は未定）"
    }
  },
  {
    "id": "case10_agri_grading",
    "stageNumber": 11,
    "difficulty": 3,
    "maxAp": 10,
    "initialTrust": 50,
    "title": "「AIカメラで桃の等級判定を全自動にして、検査員を半分に」",
    "subtitle": "農協の選果場 — 「精度98%」の前提と、間違いの重さを見極めよ！",
    "totalPanels": 6,
    "landmineCount": 2,
    "brief": {
      "caseCode": "CASE-11",
      "industry": "農業協同組合・青果物の共同選果と共販",
      "clientName": "JAあおば平（あおば平農業協同組合）果樹選果場",
      "meetingGoal": "「精度98%・検査員半減」という看板の奥で、本当に選果を詰まらせているものと、AIに任せてはいけない境界線を見極め、来シーズンに効果を測れる現実的MVPを提案せよ！",
      "budgetHint": "全体予算は未定（理事会向けに調整中）",
      "deadlineHint": "来シーズン（7月）には使い始めたい"
    }
  },
  {
    "id": "case11_knowledge_foundation",
    "stageNumber": 12,
    "difficulty": 3,
    "maxAp": 10,
    "initialTrust": 50,
    "title": "「とりあえずAIの箱を入れて、ナレッジを貯めたい」",
    "subtitle": "B2B SaaSのCS現場 — 出口なき収集とフォーマット不在の罠を見極めよ！",
    "totalPanels": 6,
    "landmineCount": 2,
    "brief": {
      "caseCode": "CASE-12",
      "industry": "B2B SaaS（業務管理クラウドのCS・導入支援）",
      "clientName": "クラウドブリッジ株式会社（従業員280名）",
      "meetingGoal": "「とりあえず箱を入れてこれから貯める・目標はそのあと」という構想の奥で、過去に蓄積が止まった真因と、育てるための最小フォーマット・鮮度境界を見極め、3ヶ月で効果を測れる現実的MVPを提案せよ！",
      "budgetHint": "全体予算は未定（事業本部長と相談中）",
      "deadlineHint": "来月から基盤を入れて書き溜めを始めたい"
    }
  }
] as const;

export const CASE_CATALOG_BY_ID: Record<string, CaseCatalogItem> = Object.fromEntries(
  CASE_CATALOG.map((item) => [item.id, item])
);

/** 動的ロード済み案件のメモリキャッシュ */
const loadedScenarios: Record<string, CaseScenario> = {};
const inflightLoads: Record<string, Promise<CaseScenario | undefined>> = {};

const CASE_LOADERS: Record<string, () => Promise<CaseScenario>> = {
  case00_tutorial: () => import('./cases/case00_tutorial').then((m) => m.CASE_00_TUTORIAL_SCENARIO),
  case01: () => import('./cases/case01').then((m) => m.CASE_01_SCENARIO),
  case02: () => import('./cases/case02').then((m) => m.CASE_02_SCENARIO),
  case03_retail_forecast: () => import('./cases/case03_retail_forecast').then((m) => m.CASE_03_SCENARIO),
  case04_buzzword_corp: () => import('./cases/case04_buzzword_corp').then((m) => m.CASE_04_SCENARIO),
  case05_land_infra: () => import('./cases/case05_land_infra').then((m) => m.CASE_05_SCENARIO),
  case06_factory_ops: () => import('./cases/case06_factory_ops').then((m) => m.CASE_06_SCENARIO),
  case07_maritime_logistics: () => import('./cases/case07_maritime_logistics').then((m) => m.CASE_07_SCENARIO),
  case08_realestate_migration: () => import('./cases/case08_realestate_migration').then((m) => m.CASE_08_SCENARIO),
  case09_telecom_billing: () => import('./cases/case09_telecom_billing').then((m) => m.CASE_09_SCENARIO),
  case10_agri_grading: () => import('./cases/case10_agri_grading').then((m) => m.CASE_10_SCENARIO),
  case11_knowledge_foundation: () => import('./cases/case11_knowledge_foundation').then((m) => m.CASE_11_SCENARIO),
};

/** 同期読み込み環境（テスト・eval等）からロード済みキャッシュへ登録する */
export function registerCaseScenario(scenario: CaseScenario): void {
  loadedScenarios[scenario.id] = scenario;
}

/** ロード済みの案件シナリオを同期取得（未ロードなら undefined） */
export function getLoadedCaseScenario(id: string | null | undefined): CaseScenario | undefined {
  return id ? loadedScenarios[id] : undefined;
}

/** 指定案件をオンデマンドで動的ロード（ロード済みなら即キャッシュを返す） */
export async function loadCaseScenario(id: string): Promise<CaseScenario | undefined> {
  if (loadedScenarios[id]) return loadedScenarios[id];
  const loader = CASE_LOADERS[id];
  if (!loader) return undefined;
  if (!inflightLoads[id]) {
    inflightLoads[id] = loader()
      .then((sc) => {
        loadedScenarios[sc.id] = sc;
        delete inflightLoads[id];
        return sc;
      })
      .catch((err) => {
        delete inflightLoads[id];
        throw err;
      });
  }
  return inflightLoads[id];
}

/** React コンポーネント用：指定案件をオンデマンドロードして返す */
export function useCaseScenario(id: string | null | undefined): {
  scenario: CaseScenario | undefined;
  loading: boolean;
} {
  const cached = getLoadedCaseScenario(id);
  const [loaded, setLoaded] = useState<CaseScenario | undefined>(cached);

  useEffect(() => {
    if (!id) {
      setLoaded(undefined);
      return;
    }
    const existing = getLoadedCaseScenario(id);
    if (existing) {
      setLoaded(existing);
      return;
    }
    let cancelled = false;
    void loadCaseScenario(id).then((sc) => {
      if (!cancelled) setLoaded(sc);
    });
    return () => {
      cancelled = true;
    };
  }, [id]);

  const scenario = cached ?? (loaded?.id === id ? loaded : undefined);
  return { scenario, loading: Boolean(id && !scenario && CASE_LOADERS[id]) };
}

/** 案件シナリオ本体から使用可能な全カード（共通＋案件特化）を返す（全案件バンドルに依存しない） */
export function getScenarioCardsFromScenario(scenario: CaseScenario | undefined): SkillCard[] {
  if (!scenario) return [];
  const commonCards: SkillCard[] = [];
  for (const id of scenario.commonCardIds) {
    const card = COMMON_CARDS_BY_ID[id];
    if (card) commonCards.push(card);
  }
  return [...commonCards, ...scenario.caseCards];
}

export function getScenarioCardsByIdFromScenario(
  scenario: CaseScenario | undefined
): Record<string, SkillCard> {
  return Object.fromEntries(
    getScenarioCardsFromScenario(scenario).map((card) => [card.id, card])
  );
}
