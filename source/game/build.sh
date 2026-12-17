#!/bin/sh
set -e
cd "$(dirname "$0")"
npx esbuild src/free.js --bundle --minify --format=iife --global-name=FreeLib --outfile=build/free.js --log-level=warning --define:__GPU__=false
node build_gpu.mjs
node build_gl1.mjs
mkdir -p dist
python3 inline.py
ls -la dist
