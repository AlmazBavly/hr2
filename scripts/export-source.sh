#!/bin/sh
set -eu

if [ "$#" -ne 1 ]; then
  echo 'Usage: npm run export:source -- /path/to/TalentMatch-source.tar.gz' >&2
  exit 2
fi

archive=$1
case "$archive" in
  /*) ;;
  *) archive="$(pwd)/$archive" ;;
esac

root=$(CDPATH='' cd -- "$(dirname -- "$0")/.." && pwd)
staging=$(mktemp -d)
trap 'rm -rf "$staging"' EXIT
rsync -a \
  --exclude='.git' --exclude='node_modules' --exclude='.next' --exclude='/hr-api/dist' \
  --exclude='/.agents' --exclude='/.codex' --exclude='/.impeccable' \
  --exclude='/skills-lock.json' --exclude='/img_01__2_.jpg' \
  --exclude='/AUTH_DISABLED_README.md' --exclude='/DEPLOYMENT.md' \
  --exclude='/hr-api/hr-api' --exclude='/hr-app/hr-api' \
  --exclude='/hr-app/next-env.d.ts' --exclude='/hr-app/src/app/landing-preview' --exclude='/docs/landing-previews' \
  --exclude='.DS_Store' --include='.env.example' --exclude='.env*' --exclude='*.tsbuildinfo' \
  --exclude='*.tar.gz' --exclude='/playwright-report' --exclude='/test-results' \
  "$root/" "$staging/TalentMatch/"
test -f "$staging/TalentMatch/hr-app/package.json"
test -f "$staging/TalentMatch/hr-api/package.json"
tar -czf "$archive" -C "$staging" TalentMatch
