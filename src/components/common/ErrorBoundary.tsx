import { Component, type ErrorInfo, type ReactNode } from 'react';
import { isChunkLoadError, tryRecoverFromChunkError } from '@/engine/chunkLoadRecovery';

interface ErrorBoundaryProps {
  /** この値が変わると（画面遷移など）エラー表示を解除して再描画する */
  resetKey: string;
  /** 「案件ボードへ戻る」で呼ぶ（ストアの初期化など） */
  onReturnTitle: () => void;
  children: ReactNode;
}

interface ErrorBoundaryState {
  error: Error | null;
}

/**
 * 画面の描画エラーでアプリ全体が空白（背景だけ）になるのを防ぐ。
 * 失敗した画面だけをやさしい案内に置き換え、案件ボードへ戻れるようにする。
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  override state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  override componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('[ErrorBoundary] 画面の描画に失敗しました', error, info.componentStack);
    if (isChunkLoadError(error)) {
      tryRecoverFromChunkError();
    }
  }

  override componentDidUpdate(prev: ErrorBoundaryProps): void {
    if (this.state.error && prev.resetKey !== this.props.resetKey) {
      this.setState({ error: null });
    }
  }

  override render(): ReactNode {
    if (!this.state.error) return this.props.children;
    const chunkErr = isChunkLoadError(this.state.error);
    return (
      <div role="alert" className="mx-auto max-w-xl px-4 py-12 text-center space-y-4">
        <p className="text-base font-extrabold text-ink">
          {chunkErr
            ? '新しいバージョンが公開されたか、画面の読み込みに失敗しました。'
            : '画面の表示でエラーが起きました。'}
        </p>
        <p className="text-sm font-bold text-ink/70">
          {chunkErr
            ? '再読み込みすると最新版で再開できます（セーブデータは保持されます）。'
            : '案件ボードへ戻ってやり直してください。'}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          {chunkErr && (
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="btn-pop px-5 py-2.5 rounded-xl bg-sticky-mint font-black text-sm"
            >
              🔄 最新版を再読み込み
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              this.props.onReturnTitle();
              this.setState({ error: null });
            }}
            className="btn-pop px-5 py-2.5 rounded-xl bg-sticky-yellow font-black text-sm"
          >
            案件ボードへ戻る
          </button>
        </div>
        <p className="text-[10px] text-ink/40 break-all">{this.state.error.message}</p>
      </div>
    );
  }
}
