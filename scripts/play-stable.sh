#!/usr/bin/env bash
# HMRゼロ安定プレイ: ビルド済み成果物を vite preview で配信し、AIブリッジも同時起動する。
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

AI_PORT="${AI_HEARING_PORT:-8787}"
PREVIEW_PORT="${PREVIEW_PORT:-4173}"

echo "📦 ビルド中..."
npm run build

AI_PID=""
PREVIEW_PID=""

cleanup() {
  trap - EXIT INT TERM
  echo ""
  echo "🛑 停止します..."
  [ -n "$PREVIEW_PID" ] && kill "$PREVIEW_PID" 2>/dev/null || true
  [ -n "$AI_PID" ] && kill "$AI_PID" 2>/dev/null || true
  wait 2>/dev/null || true
}
trap cleanup EXIT INT TERM

if lsof -nP -iTCP:"$AI_PORT" -sTCP:LISTEN >/dev/null 2>&1; then
  echo "♻️  ポート ${AI_PORT} は使用中のため、既存のAIブリッジサーバーを利用します"
else
  echo "🎙️ AIブリッジサーバーを起動します (port ${AI_PORT})"
  node server/aiHearingServer.mjs &
  AI_PID=$!
fi

echo "🎮 http://127.0.0.1:${PREVIEW_PORT}/ でプレイできます (Ctrl+C で停止)"
npx vite preview --port "$PREVIEW_PORT" --strictPort &
PREVIEW_PID=$!

wait "$PREVIEW_PID"
