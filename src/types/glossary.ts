export type GlossaryCategory =
  | 'fde'
  | 'ai'
  | 'business'
  | 'system'
  | 'governance';

export interface GlossaryEntry {
  id: string;
  term: string;
  aliases?: string[];
  reading?: string;
  category: GlossaryCategory;
  /** ひとこと定義（平易な日本語） */
  shortDef: string;
  /** FDE現場でのワンポイント注意点 */
  fdeTip: string;
  /**
   * 指定時はその案件をプレイ中の画面だけで下線を引く（案件固有の業界用語）。
   * 未指定ならどの画面でも有効な共通用語。
   */
  caseIds?: string[];
}
