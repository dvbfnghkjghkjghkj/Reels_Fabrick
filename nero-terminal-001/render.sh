#!/usr/bin/env bash
set -euo pipefail
mkdir -p nero-terminal-001/public result
mv "$RUNNER_TEMP/nt001.wav" nero-terminal-001/public/voice.wav
npm install --no-audit --no-fund --package-lock=false > "$RUNNER_TEMP/npm.log" 2>&1 || { echo "npm install failed"; tail -20 "$RUNNER_TEMP/npm.log"; exit 1; }
node tools/whisper.mjs nero-terminal-001/public/voice.wav ru > "$RUNNER_TEMP/whisper.log" 2>&1 || { echo "Whisper failed"; exit 1; }
python3 nero-terminal-001/timing.py
# Capture the actual local HTML report, not a reconstruction.
CHROME="$(command -v google-chrome || command -v chromium || command -v chromium-browser)"
"$CHROME" --headless --no-sandbox --disable-gpu --disable-background-networking --no-first-run --no-default-browser-check --hide-scrollbars --window-size=820,850 --screenshot="$PWD/nero-terminal-001/public/dashboard.png" "file://$RUNNER_TEMP/nt-evidence/dashboard.html" > "$RUNNER_TEMP/dashboard.log" 2>&1
test -s nero-terminal-001/public/dashboard.png
python3 "$RUNNER_TEMP/nt-evidence/inventory.py" > nero-terminal-001/public/inventory.txt
python3 - <<'PY'
import json,pathlib
p=pathlib.Path('nero-terminal-001/public')
output=(p/'inventory.txt').read_text().strip()
assert json.loads(output)=={'bolts':9}
(p/'inventory.json').write_text(json.dumps({'output':output}))
PY
g++ -std=c++20 -O3 nero-terminal-001/scene.cpp -o "$RUNNER_TEMP/nt001-scene"
"$RUNNER_TEMP/nt001-scene" < nero-terminal-001/bounds.txt | ffmpeg -v error -y -f image2pipe -framerate 30 -vcodec ppm -i pipe:0 -c:v libx264 -preset fast -crf 20 -pix_fmt yuv420p nero-terminal-001/public/native.mp4
npx --no-install remotion render nero-terminal-001/index.jsx NeroTerminal001 result/final.mp4 --public-dir=nero-terminal-001/public --concurrency=2 --gl=swangle --crf=24 > "$RUNNER_TEMP/render.log" 2>&1 || { echo "Remotion failed"; exit 1; }
python3 nero-terminal-001/finish.py
