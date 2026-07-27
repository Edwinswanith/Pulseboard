#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

echo "Exporting Expo web app..."
EXPO_NO_TELEMETRY=1 EXPO_PUBLIC_API_URL= npx expo export --platform web

echo "Staging web export for Next.js..."
rm -rf backend/public
mkdir -p backend/public
cp -r dist/. backend/public/

echo "Building Next.js (API + web)..."
npx next build backend

echo "Vercel build complete (output: backend/.next)."
