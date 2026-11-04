#!/usr/bin/env bash
# Pre-release checks for the static site. Fails while any [[PLACEHOLDER]] is left,
# so an unfinished imprint or contact address can never go live.
set -euo pipefail
cd "$(dirname "$0")/.."

if grep -rn '\[\[[A-Z_]*\]\]' site/; then
	echo "fill in the placeholders above first (see README)" >&2
	exit 1
fi

# Every page must load the language script and the stylesheet, and keep the
# strict CSP satisfiable: no inline <script> bodies or style attributes
for page in site/*.html; do
	grep -q 'src="/assets/lang.js"' "$page" || { echo "$page: lang.js missing" >&2; exit 1; }
	grep -q 'href="/assets/style.css"' "$page" || { echo "$page: style.css missing" >&2; exit 1; }
	if grep -nE '<script>|<script [^>]*>[^<]|style="' "$page"; then
		echo "$page: inline script or style breaks the CSP in nginx.conf" >&2
		exit 1
	fi
done
echo "checks ok"
