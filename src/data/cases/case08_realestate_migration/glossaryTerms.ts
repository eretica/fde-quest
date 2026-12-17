import type { GlossaryEntry } from '@/types';

const C08 = 'case08_realestate_migration';

/** この案件の業界・ドメイン用語（caseIds にこの案件IDを必ず付ける）。glossaryDomain.ts が読み込む */
export const C08_GLOSSARY: GlossaryEntry[] = [
  {
    id: 'dom_c08_pm',
    term: 'PM業務',
    reading: 'ピーエムぎょうむ',
    category: 'business',
    shortDef:
      'プロパティマネジメント業務。オーナーに代わって賃貸物件の入居者募集・契約・家賃の回収・修繕などを管理する仕事。',
    fdeTip:
      '管理会社は「オーナー」と「入居者」の両方と契約を持つ。誰との、どの契約の話をしているのかを最初に確かめよう。',
    caseIds: [C08],
  },
  {
    id: 'dom_c08_management_entrust',
    term: '管理委託',
    reading: 'かんりいたく',
    category: 'business',
    shortDef:
      'オーナーが管理会社に物件の管理を任せる契約形態。家賃はオーナーの収入で、管理会社は管理料を受け取る。',
    fdeTip:
      '同じ管理会社でも、管理委託とサブリースではお金の流れが違う。どちらの形の物件かで、扱うデータが変わらないかを聞こう。',
    caseIds: [C08],
  },
  {
    id: 'dom_c08_sublease',
    term: 'サブリース',
    category: 'business',
    shortDef:
      '管理会社などがオーナーから物件を一括で借り上げ、それを入居者に又貸し（転貸）する仕組み。',
    fdeTip:
      '1つの部屋に「オーナーとの契約」と「入居者との契約」が重なることがある。データを1部屋1件の前提で設計していないか確かめよう。',
    caseIds: [C08],
  },
  {
    id: 'dom_c08_master_lease',
    term: 'マスターリース',
    category: 'business',
    shortDef: 'サブリースで、管理会社などがオーナーから物件を一括で借り上げる側の契約。',
    fdeTip:
      'オーナーへの支払い額は、入居者の家賃とは別の取り決めで決まることがある。送金の計算の元になる契約がどれかを聞こう。',
    caseIds: [C08],
  },
  {
    id: 'dom_c08_deposit',
    term: '敷金',
    reading: 'しききん',
    category: 'business',
    shortDef:
      '賃貸借契約のときに入居者が預ける保証金。退去時に、未払いの家賃や入居者が負担する修繕費などを差し引いて返す。',
    fdeTip:
      '退去時の精算は、契約や特約の内容で差し引く額が変わる。精算の根拠にしている書類がどれかを確かめよう。',
    caseIds: [C08],
  },
  {
    id: 'dom_c08_renewal_fee',
    term: '更新料',
    reading: 'こうしんりょう',
    category: 'business',
    shortDef: '賃貸借契約を更新するときに、入居者が貸主に支払う一時金。地域や契約によって有無や金額が異なる。',
    fdeTip:
      '更新料の額は、更新時点の賃料をもとに決まることが多い。賃料が途中で変わっていないかもあわせて聞こう。',
    caseIds: [C08],
  },
  {
    id: 'dom_c08_restoration',
    term: '原状回復',
    reading: 'げんじょうかいふく',
    category: 'business',
    shortDef:
      '退去時に、入居者が借りた部屋を元の状態に戻すこと。通常の使用による傷みや経年劣化は、原則として入居者の負担にならない。',
    fdeTip:
      '誰がどこまで負担するかは、契約や特約で取り決めていることがある。トラブルになりやすい所なので、取り決めの書類の場所を確かめよう。',
    caseIds: [C08],
  },
  {
    id: 'dom_c08_special_clause',
    term: '特約',
    reading: 'とくやく',
    category: 'governance',
    shortDef: '契約書の標準の条項とは別に、当事者どうしで個別に取り決めた条件。',
    fdeTip:
      '特約は契約ごとに書き方がまちまちで、手書きで追記されることもある。一律のルールで読み取れる前提か確かめよう。',
    caseIds: [C08],
  },
  {
    id: 'dom_c08_memorandum',
    term: '覚書',
    reading: 'おぼえがき',
    category: 'governance',
    shortDef: '契約を結んだあとに、条件の変更や追加の取り決めを書面にしたもの。元の契約と合わせて効力を持つ。',
    fdeTip:
      '「契約書」だけを集めても、覚書で条件が変わっていれば今の条件にならない。契約のあとに交わした書類がないかを必ず聞こう。',
    caseIds: [C08],
  },
  {
    id: 'dom_c08_rent_revision',
    term: '賃料改定',
    reading: 'ちんりょうかいてい',
    category: 'business',
    shortDef: '契約の途中や更新のときに、貸主と借主が合意して家賃の額を変えること。',
    fdeTip:
      '賃料が途中で変わっていれば、その記録がどこにあるかで「今の家賃」が決まる。台帳に反映される流れまで聞こう。',
    caseIds: [C08],
  },
  {
    id: 'dom_c08_statutory_renewal',
    term: '法定更新',
    reading: 'ほうていこうしん',
    category: 'governance',
    shortDef:
      '建物の賃貸借で、期間が過ぎても更新の手続きがされず入居が続いた場合などに、法律の定めにより従前と同じ条件（期間は定めのないものになる）で契約が更新されたものとみなされること。',
    fdeTip:
      '更新の書類がないことが、契約が切れたことを意味するとは限らない。「書類がない契約」をどう扱っているかを聞こう。',
    caseIds: [C08],
  },
];
