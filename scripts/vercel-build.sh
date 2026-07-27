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

echo "Preparing Vercel output..."
rm -rf .next public next.config.js
cp -r backend/.next .next
cp -r backend/public public
cp backend/next.config.js next.config.js

echo "Vercel build complete."
