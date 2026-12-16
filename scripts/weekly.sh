#!/usr/bin/env bash
# Production pushes only run in the default-branch Actions job.
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p .reports
site=https://knxjd2025.github.io/yourcommercialroofingexperts/
summary=${GITHUB_STEP_SUMMARY:-/dev/null}

case "${1:-}" in
measure)
  python3 scripts/measure.py
  sed '/^## City results/,$d' .reports/rankings.md >> "$summary"
  ;;
build)
  if [[ ${GITHUB_ACTIONS:-} != true ]]; then bash scripts/weekly.sh measure; fi
  node scripts/advance.mjs
  cat .reports/releases.md >> "$summary"
  node src/build.mjs
  node tests/releases.mjs
  python3 tests/measure.py
  python3 tests/site.py
  python3 tests/rankings.py
  python3 tests/search_console.py
  python3 scripts/audit.py | tee .reports/build.md >> "$summary"
  git diff --stat -- public src/edition.json > .reports/changes.txt
  ;;
browser)
  if [[ ${GITHUB_ACTIONS:-} == true ]]; then
    python3 -m pip install --disable-pip-version-check playwright==1.56.0
    export BROWSER_PATH="$(command -v google-chrome)"
    test -x "$BROWSER_PATH"
  fi
  python3 -m http.server 5194 --bind 127.0.0.1 --directory public >/dev/null 2>&1 &
  pid=$!
  trap 'kill "$pid" 2>/dev/null || true' EXIT
  export TEST_URL=http://127.0.0.1:5194/
  curl --fail --silent --retry 4 --retry-connrefused "$TEST_URL" >/dev/null
  kill -0 "$pid"
  for suite in browser ui comparison planner; do python3 "tests/$suite.py"; done
  ;;
publish)
  [[ ${GITHUB_ACTIONS:-} == true && $GITHUB_REF == refs/heads/main ]]
  git fetch origin main gh-pages
  [[ "$(git rev-parse origin/main)" == "$GITHUB_SHA" ]] || { echo "Newer changes detected. Rerun from main."; exit 1; }
  git config user.name 'github-actions[bot]'
  git config user.email '41898282+github-actions[bot]@users.noreply.github.com'
  git add -- public src/edition.json
  if ! git diff --cached --quiet; then
    git commit -m "Refresh the four-week roofing plan and release due owner examples"
    git push origin HEAD:main
  fi
  if ! git diff --quiet origin/gh-pages HEAD:public; then
    # Protect independent production edits. Only replace a previously shipped public tree.
    prior=$(git rev-parse 'origin/gh-pages^{tree}')
    matched=false
    while read -r latest; do
      if [[ $(git rev-parse "$latest:public") == "$prior" ]]; then matched=true; break; fi
    done < <(git rev-list --max-count=100 HEAD)
    if [[ "$matched" != true ]]; then echo 'Pages has independent edits. Reconcile before deploying.'; exit 1; fi
    target=$(git commit-tree HEAD:public -p origin/gh-pages -m "Publish owner resources from $(git rev-parse --short HEAD)")
    git push origin "$target:refs/heads/gh-pages"
  fi
  # A GITHUB_TOKEN commit does not itself trigger a Pages build.
  target=$(git rev-parse origin/gh-pages)
  endpoint="repos/$GITHUB_REPOSITORY/pages/builds"
  last=$(gh api "$endpoint/latest" --jq '.commit + " " + .status')
  if [[ "$last" != "$target built" ]]; then
    gh api --method POST "$endpoint"
    for _ in {1..60}; do
      sleep 10
      last=$(gh api "$endpoint/latest" --jq '.commit + " " + .status')
      if [[ $last == "$target built" ]]; then break; fi
      if [[ $last == "$target errored" ]]; then echo 'Pages build failed'; exit 1; fi
    done
    [[ $last == "$target built" ]] || { echo 'Could not confirm Pages deployment'; exit 1; }
  fi
  echo "Published Pages revision $target" >> "$summary"
  ;;
report)
  failed=0
  if [[ -f .reports/feed-failure.md ]]; then failed=1; fi
  python3 scripts/search_console.py >.reports/search-console.md || failed=1
  cat .reports/search-console.md >> "$summary"
  if grep -q '^Skipped' .reports/search-console.md; then echo '::notice::Search Console is not connected.'; fi
  # Anchor to a specific Monday to avoid calendar month and ISO-year resets.
  days=$(( ($(date -u +%s) - $(date -ud 2026-12-14 +%s)) / 86400 ))
  if [[ ${FULL_AUDIT:-} == true ]] || (( days / 7 % 2 == 0 )); then
    python3 scripts/audit.py --live "$site" | tee .reports/live.md >> "$summary" || failed=1
  fi
  exit "$failed"
  ;;
*) echo 'Use measure, build, browser, publish or report'; exit 2 ;;
esac
