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
}
