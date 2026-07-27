#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

cleanup() {
  rm -f pages
}

trap cleanup EXIT

echo "Exporting Expo web app..."
EXPO_NO_TELEMETRY=1 EXPO_PUBLIC_API_URL= npx expo export --platform web

echo "Staging web export for Next.js..."
rm -rf public
mkdir -p public
cp -r dist/. public/

echo "Linking backend API routes into root Next.js app..."
rm -f pages
ln -s backend/pages pages
cp next.config.vercel.js next.config.js

echo "Building Next.js (API + web) from repo root..."
cp tsconfig.json tsconfig.expo.bak
npx next build
mv tsconfig.expo.bak tsconfig.json

echo "Vercel build complete."
