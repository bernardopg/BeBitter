#!/usr/bin/env bash
# Exercise the real backup, rsync, rollback and release logic in a private tree.
set -euo pipefail
root=$PWD
work=$(mktemp -d /tmp/bebitter-XXXXXXXX)
trap 'rm -rf -- "$work"' EXIT
cd "$work"
export HOME=$work PATH="$work/bin:$PATH" GITHUB_STEP_SUMMARY=$work/summary
export DEPLOY_SSH_HOST=fixture.invalid DEPLOY_SSH_USER=u100 DEPLOY_SSH_PORT=22
export DEPLOY_REMOTE_DIR=$work/domains/bebitterbebetter.com.br/public_html DEPLOY_SSH_KEY_PATH=$work/key
remote=$DEPLOY_REMOTE_DIR
mkdir -p bin scripts dist "$remote/browser"
touch key dist/{.htaccess,robots.txt,sitemap.xml,feed.xml}
echo new > dist/index.html
echo old > "$remote/index.html"
echo keep > "$remote/browser/index.html"
cat > bin/ssh <<'SH'
#!/usr/bin/env bash
set -eu
echo attempt >> "$HOME/attempts"
if [[ -n ${DENY:-} ]]; then echo "Permission denied (publickey)" >&2; exit 255; fi
while [[ $1 != fixture.invalid && $1 != u100@fixture.invalid ]]; do shift; done
shift
if [[ $1 == rsync ]]; then exec "$@"; fi
[[ $1 == "set -eu;"* ]]
exec bash -c "$1"
SH
chmod +x bin/ssh
cat > scripts/check-site.sh <<'SH'
set -eu
cat "$DEPLOY_REMOTE_DIR/index.html" >> "$HOME/seen"
[[ $# == 1 ]]
SH
deploy=(node "$root/scripts/deploy.ts" --skip-build)
if DENY=1 "${deploy[@]}" --dry-run >log 2>&1; then exit 1; fi
[[ $(wc -l < attempts) == 1 ]]
grep -q 'Permission denied' log
"${deploy[@]}" --dry-run
[[ $(cat "$remote/index.html") == old && ! -e seen ]]
if "${deploy[@]}" >log 2>&1; then exit 1; fi
grep -q 'Restoring BeBitter' log || { cat log; exit 1; }
[[ $(cat seen) == $'new\nold' && ! -e $remote.deploy-lock ]]
[[ $(cat "$remote/browser/index.html") == keep && $(cat "$remote/index.html") == old ]]

git init -q
git -c user.name=test -c user.email=test@example.invalid commit -qm fixture --allow-empty
git tag v1.2.9
git tag v1.2.10
GITHUB_SHA=$(git rev-parse HEAD)
export GITHUB_SHA
[[ $(bash "$root/scripts/publish-release.sh" --tag-at-head) == v1.2.10 ]]
echo "$GITHUB_SHA" >dist/deploy-revision.txt
tar czf bebitter-dist.tar.gz -C dist .
zip -q archive.zip bebitter-dist.tar.gz
echo 'cat archive.zip' >bin/gh
chmod +x bin/gh
export GH_REPO=test/fixture
digest=$(sha256sum archive.zip | cut -d' ' -f1)
bash "$root/scripts/download-production-artifact.sh" 1 "$digest"
if GITHUB_SHA=wrong bash "$root/scripts/download-production-artifact.sh" 1 "$digest"; then exit 1; fi
if bash "$root/scripts/download-production-artifact.sh" 1 "$(printf '%064d' 0)" 2>/dev/null; then exit 1; fi

echo 'echo "$@" > incident' > scripts/automation-issue.sh
export RUN_URL=https://example.invalid
FIRST=network SECOND=healthy bash "$root/scripts/reconcile-health.sh"
grep -qx 'BeBitter: site indisponível ou degradado' incident
for kind in network content tls; do
  if FIRST=$kind SECOND=$kind bash "$root/scripts/reconcile-health.sh"; then exit 1; fi
  grep -q "$kind / $kind" incident
done
# Probe classification must survive curl's exit status and diagnostic calls.
# shellcheck disable=SC2016 # Evaluated in the child probe.
echo 'exit "$FAILURE"' > scripts/check-site.sh
for cmd in getent curl; do
  printf '#!/bin/sh\nexit 1\n' >"bin/$cmd"
  chmod +x "bin/$cmd"
done
export GITHUB_OUTPUT=$work/output
FAILURE=28 bash "$root/scripts/probe-site.sh"
grep -qx result=network output
FAILURE=22 bash "$root/scripts/probe-site.sh"
grep -qx result=content output
echo 'Automation checks passed'
