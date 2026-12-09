#!/usr/bin/env bash
# Builds the two release assets into dist/:
#   wsp-3d-scenes.zip              → WordPress plugin (top folder wsp-3d-scenes/)
#   wordpress-3d-homepage-skill.zip → Claude skill (top folder wordpress-3d-homepage/)
set -euo pipefail
cd "$(dirname "$0")/.."

rm -rf dist
mkdir -p dist
(cd plugin && zip -rq ../dist/wsp-3d-scenes.zip wsp-3d-scenes -x '*.DS_Store')
(cd skills && zip -rq ../dist/wordpress-3d-homepage-skill.zip wordpress-3d-homepage -x '*.DS_Store')
ls -lh dist
