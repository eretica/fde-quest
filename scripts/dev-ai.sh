#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

echo "🎙️ FDEクエスト AI×音声モード用サーバーと開発画面を起動します..."
node server/aiHearingServer.mjs &
AI_PID=$!

cleanup() {
  echo ""
  echo "🛑 AIブリッジサーバー (PID: $AI_PID) を停止します..."
  kill "$AI_PID" 2>/dev/null || true
}
trap cleanup EXIT INT TERM

npx vite
