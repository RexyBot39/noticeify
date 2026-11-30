#!/bin/sh
# Builds embed/noticeify-embed.js into one minified file served by the API
# at /api/v1/embed/noticeify.js. Run from the repo root, then commit
# backend/public/noticeify.js.
set -e
cd "$(dirname "$0")/.."
npx --yes esbuild@0.24.0 embed/noticeify-embed.js \
  --bundle --minify --format=iife --target=es2018 \
  --outfile=backend/public/noticeify.js
