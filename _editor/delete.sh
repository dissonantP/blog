#!/usr/bin/env bash
# Delete a post (run by the editor's Delete button as a Meatspace Site command, in the repo root).
# The post's file name arrives on stdin. Deploy publishes the removal.
set -euo pipefail
cd "$(dirname "$0")/.."
read -r name
[[ "$name" =~ ^[0-9]{4}-[0-9]{2}-[0-9]{2}-[a-z0-9][a-z0-9-]*\.md$ ]] || { echo "bad post name" >&2; exit 1; }
[ -e "_posts/$name" ] || { echo "no such post" >&2; exit 1; }
if git cat-file -e "HEAD:_posts/$name" 2>/dev/null; then git rm -q -f -- "_posts/$name"; else rm -- "_posts/$name"; fi
echo "deleted $name"
