#!/bin/sh
set -eu

ROOT=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
MASIFIC_REPOSITORY=${MASIFIC_REPOSITORY:-https://github.com/acmisrs/masific.git}
MASIFIC_BASE=${MASIFIC_BASE:-main}
TARGET=front/public/ownais

cd "$ROOT"
if [ -n "$(git status --porcelain)" ]; then
  echo "publish: commit or discard local changes first" >&2
  exit 1
fi
npm run --silent verify

COMMIT=$(git rev-parse --short=12 HEAD)
BRANCH="ownais/publish-$COMMIT"
WORK=$(mktemp -d)
trap 'rm -rf "$WORK"' EXIT

node tools/build.mjs --out "$WORK/panel"
git clone --quiet --depth 1 --branch "$MASIFIC_BASE" "$MASIFIC_REPOSITORY" "$WORK/masific"

cd "$WORK/masific"
git checkout --quiet -b "$BRANCH"
rm -rf "$TARGET"
mkdir -p "$TARGET"
cp -R "$WORK/panel/." "$TARGET/"
printf '{"schemaVersion":1,"authored":["%s"],"generated":[],"exempt":[]}\n' "$TARGET" > "$WORK/policy.json"
node "$ROOT/tools/check-source.mjs" --root "$WORK/masific" --policy "$WORK/policy.json"

git add -A "$TARGET"
if git diff --cached --quiet; then
  echo "publish: $TARGET in $MASIFIC_BASE already matches Ownais $COMMIT"
  exit 0
fi
git commit --quiet -m "Ownais: publicar panel ($COMMIT)"
git push --quiet -u origin "$BRANCH"

TITLE="Ownais: publicar panel ($COMMIT)"
BODY="Panel generado por npm run publish:masific desde acmisrs/ownais $COMMIT. Solo cambia $TARGET. Al fusionar en $MASIFIC_BASE, Workers Builds despliega masific automáticamente."
if command -v gh >/dev/null 2>&1 && gh pr create --repo acmisrs/masific --base "$MASIFIC_BASE" --head "$BRANCH" --title "$TITLE" --body "$BODY"; then
  exit 0
fi
echo "publish: branch $BRANCH pushed; open the pull request at https://github.com/acmisrs/masific/compare/$MASIFIC_BASE...$BRANCH"
