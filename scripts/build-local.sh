#!/usr/bin/env bash
# Local build with the pinned tools: prepare-build, SUSHI, IG Publisher.
#   bash scripts/build-local.sh            full build
#   bash scripts/build-local.sh --sushi    SUSHI only
# Needs Node 22, Java 17 or newer, Ruby with Jekyll and network access.
# TX_SERVER overrides the terminology server (default https://tx.fhir.org).
# PUBLISHER_JAR points to an existing publisher.jar. It is still checked.
set -euo pipefail
root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "${root}"
# shellcheck source=scripts/toolchain.env
source scripts/toolchain.env

if grep -q '{{[A-Z_]*}}' sushi-config.yaml; then
  echo "error: sushi-config.yaml still has placeholders. Run scripts/new-ig.mjs first." >&2
  exit 1
fi

bash scripts/prepare-build.sh
npx --yes "fsh-sushi@${SUSHI_VERSION}" .
[ "${1:-}" = "--sushi" ] && exit 0

jar="${PUBLISHER_JAR:-${root}/publisher.jar}"
if [ ! -f "${jar}" ]; then
  curl --fail --location --silent --show-error \
    "https://github.com/HL7/fhir-ig-publisher/releases/download/${PUBLISHER_VERSION}/publisher.jar" --output "${jar}"
fi
echo "${PUBLISHER_SHA256}  ${jar}" | sha256sum --check --quiet
java -Xmx6g -jar "${jar}" -ig ig.ini -tx "${TX_SERVER:-https://tx.fhir.org}" \
  -fhir-settings "${root}/.github/fhir-settings.json"
node -e 'const q=require("./output/qa.json");console.log(`QA: ${q.errs} error(s), ${q.warnings} warning(s)`);process.exit(q.errs?1:0)'
