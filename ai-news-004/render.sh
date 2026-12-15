#!/usr/bin/env bash
set -euo pipefail
mkdir -p ai-news-004/public result
mv "$RUNNER_TEMP/ai004.wav" ai-news-004/public/voice.wav
npm install --no-audit --no-fund --package-lock=false > "$RUNNER_TEMP/npm.log" 2>&1 || { echo "npm install failed"; tail -20 "$RUNNER_TEMP/npm.log"; exit 1; }
node tools/whisper.mjs ai-news-004/public/voice.wav ru > "$RUNNER_TEMP/whisper.log" 2>&1 || { echo "Whisper failed"; exit 1; }
python3 ai-news-004/timing.py
g++ -std=c++20 -O3 ai-news-004/scene.cpp -o "$RUNNER_TEMP/ai004-scene"
"$RUNNER_TEMP/ai004-scene" < ai-news-004/bounds.txt | ffmpeg -v error -y -f image2pipe -framerate 30 -vcodec ppm -i pipe:0 -c:v libx264 -preset fast -crf 20 -pix_fmt yuv420p ai-news-004/public/native.mp4
npx --no-install remotion render ai-news-004/index.jsx AINews004 result/final.mp4 --public-dir=ai-news-004/public --concurrency=2 --gl=swangle --crf=23 > "$RUNNER_TEMP/render.log" 2>&1 || { echo "Remotion failed"; exit 1; }
python3 ai-news-004/finish.py
