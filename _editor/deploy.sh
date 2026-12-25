#!/usr/bin/env bash
# Deploy the blog (run by the editor's Deploy button as a Meatspace Site command, in the repo root):
# commit the posts and push to GitHub, which builds it with Pages, and keep _editor/status.json up to date.
# The repo is public, so an unpublished post that git doesn't have yet is never staged.
set -uo pipefail
cd "$(dirname "$0")/.."

status() {
  python3 -c 'import json,sys,datetime; d={"state":sys.argv[1],"at":datetime.datetime.now().astimezone().isoformat(timespec="seconds")}
if len(sys.argv)>2: d["message" if sys.argv[1]=="error" else "commit"]=sys.argv[2]
print(json.dumps(d))' "$@" > _editor/status.json
}
fail() { echo "$1" >&2; status error "$1"; exit 1; }

status queued
git add -A
for f in _posts/*.md; do
  [ -e "$f" ] || continue
  git cat-file -e "HEAD:$f" 2>/dev/null || { grep -q '^published:[[:space:]]*false' "$f" && git reset -q -- "$f"; }
done
if ! git diff --cached --quiet; then git commit -q -m "Blog: update posts" || fail "git commit failed"; fi
git push -q origin main || fail "git push failed"
sha=$(git rev-parse HEAD)
status pushed "$sha"
echo "pushed $sha, waiting for the GitHub Pages build"

# The latest build is the one for this commit once GitHub has started it.
for _ in $(seq 60); do
  read -r commit state < <(gh api repos/dissonantP/blog/pages/builds/latest -q '"\(.commit) \(.status)"' 2>/dev/null) || true
  if [ "${commit:-}" = "$sha" ]; then
    case "$state" in
      built) status live "$sha"; echo live; exit 0 ;;
      errored) fail "the GitHub Pages build failed" ;;
    esac
  fi
  sleep 10
done
fail "timed out waiting for the GitHub Pages build"
