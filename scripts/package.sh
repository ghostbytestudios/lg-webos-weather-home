#!/usr/bin/env bash
# Build the installable IPK into dist/.
# Needs the webOS CLI:  npm install -g @webos-tools/cli
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p dist
ares-package app service -o dist
ls -l dist
