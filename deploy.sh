#!/usr/bin/env bash
# Публикация сайта игры в normanrus/kapcha и включение GitHub Pages.
# Нужен токен с правами: Contents: read/write, Pages: read/write (fine-grained)
# или classic PAT со scope "repo".
#
#   GH_WRITE_TOKEN=ghp_xxx ./deploy.sh
#   ./deploy.sh ghp_xxx
set -euo pipefail

TOKEN="${1:-${GH_WRITE_TOKEN:-}}"
if [ -z "${TOKEN}" ]; then
  echo "usage: GH_WRITE_TOKEN=<token> ./deploy.sh" >&2
  exit 1
fi
OWNER=normanrus
REPO=kapcha
API="https://api.github.com/repos/${OWNER}/${REPO}"
AUTH="Authorization: Bearer ${TOKEN}"
ACC="Accept: application/vnd.github+json"

echo "== push =="
git push "https://x-access-token:${TOKEN}@github.com/${OWNER}/${REPO}.git" main

echo "== pages: enable =="
body='{"source":{"branch":"main","path":"/"}}'
code=$(curl -s -o /tmp/pages.json -w '%{http_code}' -X POST -H "${AUTH}" -H "${ACC}" "${API}/pages" -d "${body}")
if [ "${code}" = "409" ]; then
  curl -s -X PUT -H "${AUTH}" -H "${ACC}" "${API}/pages" -d "${body}" > /tmp/pages.json
elif [ "${code}" != "201" ] && [ "${code}" != "204" ]; then
  cat /tmp/pages.json; exit 1
fi

echo "== wait for build =="
for i in $(seq 1 30); do
  sleep 5
  url=$(curl -s -H "${AUTH}" -H "${ACC}" "${API}/pages" | python3 -c 'import sys,json;d=json.load(sys.stdin);print(d.get("html_url",""))' 2>/dev/null || true)
  st=$(curl -s -o /dev/null -w '%{http_code}' "https://${OWNER}.github.io/${REPO}/" || true)
  echo "  try ${i}: site=${st}"
  if [ "${st}" = "200" ]; then break; fi
done

echo
echo "landing : https://${OWNER}.github.io/${REPO}/"
echo "web     : https://${OWNER}.github.io/${REPO}/web/"
echo "apk     : https://${OWNER}.github.io/${REPO}/kapchi-2.0.apk"
echo "repo    : https://github.com/${OWNER}/${REPO}"
