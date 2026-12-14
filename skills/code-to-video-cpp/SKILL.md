---
name: code-to-video-cpp
description: Shared optional C++ 3D rendering and Remotion integration for all Reels Fabrik directors.
version: 0.1
status: experimental
---
# C++ 3D Styles — Reels Fabrik
Available to every current and future director, independent of other visual skills. Use when appropriate; do not force C++ into every film. Read the current REELS_FABRIK_RULES.md on Google Drive first. Preserve existing workflows and approved edits.

## Upstream
- https://github.com/petergpt/cpp-3d-styles
- https://github.com/petergpt/cpp-3d-styles/blob/main/AGENTS.md
- https://github.com/petergpt/cpp-3d-styles/blob/main/skills/code-to-video-cpp/SKILL.md
- https://cpp-3d-styles.petergostev.chatgpt.site/
Use the upstream skill and relevant references, choose up to three candidate styles, inspect the chosen recipe and source, adapt the technique (not the plot), prove difficult motion before expanding. Pin the upstream revision; include MIT copyright/permission notice when distributing substantial portions. Third-party footage/audio are excluded from MIT. Never execute arbitrary unreviewed code with project credentials.

## Pipeline
C++20 CPU renderer -> portrait frames/MP4 (H.264 yuv420p) -> Remotion staticFile/OffthreadVideo -> typography, sound, edit -> final MP4. Use one timeline clock; check actual dimensions, duration, motion, audio, text and camera composition. Do not merely stretch landscape frames.
Benchmark: .github/workflows/cpp-3d-hybrid.yml; isolated files under cpp-3d/. Fast 540x960, Full 1080x1920, same six-second native scene, 24 fps source / 30 fps Remotion; both 9:16. Covers remain 1080x1920. Production timing/quality should follow the actual approved voice and scene. Fast is a draft; Full production only after approval. Paired benchmark is technical testing, not automatic publication.
Record upstream revision, compile/native/Remotion elapsed times, runner, dimensions, fps, frames, file sizes. Inspect exact encode; no unverified results. Upstream independent picture/audio review requires specified GPT-6.3-Astra and Video Tool; report if unavailable, never falsely mark review passed.

## Delivery
Follow project rules: actual MP4, YouTube title, description, first comment and three distinct separate covers, plus error notice. Telegram credentials only in isolated delivery job. Check each API response, label benchmark modes, do not claim delivery before confirmation. Other social materials only on request.
Do not declare this integration production-ready until both benchmark modes and delivery are verified and the owner approves visual quality. Existing Remotion and other skills remain unchanged.
