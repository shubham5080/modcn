#!/usr/bin/env bash
# Create a public GitHub repo and push this project (requires auth).
# Option A: run `gh auth login` once, then: ./create-github-repo.sh
# Option B: export GITHUB_TOKEN=ghp_xxx (classic PAT, repo scope), then run this script.

set -euo pipefail
REPO_NAME="${1:-modcn}"
REMOTE_USER="${GITHUB_USER:-shubham5080}"
ROOT="$(cd "$(dirname "$0")" && pwd)"
cd "$ROOT"
export PATH="${HOME}/.local/bin:${PATH}"

if command -v gh >/dev/null 2>&1 && gh auth status >/dev/null 2>&1; then
  echo "Using GitHub CLI (gh)..."
  gh repo create "${REMOTE_USER}/${REPO_NAME}" --public --source=. --remote=origin --push
  echo "Done: https://github.com/${REMOTE_USER}/${REPO_NAME}"
  exit 0
fi

TOKEN="${GITHUB_TOKEN:-${GH_TOKEN:-}}"
if [[ -z "${TOKEN}" ]]; then
  echo "No GitHub auth found."
  echo "Either:  install gh (https://cli.github.com) and run: gh auth login"
  echo "Or:      export GITHUB_TOKEN=your_classic_pat_with_repo_scope"
  exit 1
fi

echo "Creating repo via GitHub API..."
curl -sS -f -X POST \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "Accept: application/vnd.github+json" \
  -H "X-GitHub-Api-Version: 2022-11-28" \
  https://api.github.com/user/repos \
  -d "{\"name\":\"${REPO_NAME}\",\"private\":false,\"description\":\"ARP & RARP visual study\"}" \
  | python3 -c "import sys,json; d=json.load(sys.stdin); print('Created:', d.get('html_url', d))"

git remote remove origin 2>/dev/null || true
git remote add origin "git@github.com:${REMOTE_USER}/${REPO_NAME}.git"
git push -u origin main

echo "Done: https://github.com/${REMOTE_USER}/${REPO_NAME}"
