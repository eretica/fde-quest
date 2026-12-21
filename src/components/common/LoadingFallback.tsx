/** 画面チャンク読み込み中の軽量フォールバック（明るいボード調・依存なし） */
export function LoadingFallback() {
  return (
    <div
      className="flex min-h-[50vh] items-center justify-center p-6 text-ink"
      role="status"
      aria-live="polite"
    >
      <div className="card-pop-sm bg-white px-6 py-4 text-sm font-bold">
        読み込み中…
      </div>
    </div>
  );
}
