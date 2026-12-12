/**
 * セリフ本文の正規化（UI側が外側を「」で囲む前提のガード）。
 * - 全体が「…」で包まれていれば外側を剥がす
 * - 先頭が 「 で始まる（例: 「A」とのことですが…）場合は、文中の「」を『』へ置換して二重カギカッコを避ける
 * 文中の語句引用はデータ側で『…』を使う方針。
 */
export function normalizeDialogueBody(text: string): string {
  const trimmed = text.trim();
  if (!trimmed.startsWith('「')) return trimmed;
  const inner = trimmed.slice(1, trimmed.endsWith('」') ? -1 : undefined);
  const isFullyWrapped =
    trimmed.endsWith('」') && !inner.includes('「') && !inner.includes('」');
  if (isFullyWrapped) return inner;
  return trimmed.replace(/「/g, '『').replace(/」/g, '』');
}

/** セリフを「」で囲む（先頭がすでに 「 の文字列を二重に囲まない） */
export function wrapDialogueQuote(text: string): string {
  return `「${normalizeDialogueBody(text)}」`;
}
