#!/bin/zsh
cd "${0:A:h}"
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
if ! command -v node >/dev/null 2>&1; then
  echo 'Node.js 22 or newer is required to run Margin Helper.'
  echo 'Install Node.js from https://nodejs.org then open this helper again.'
  read -r '?Press Return to close.'
  exit 1
fi
node scripts/bridge.mjs
if [ $? -ne 0 ]; then read -r '?Press Return to close.'; fi
