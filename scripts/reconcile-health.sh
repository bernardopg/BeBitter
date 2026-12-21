#!/usr/bin/env bash
set -euo pipefail
title='BeBitter: site indisponível ou degradado'
echo "Probe: ${FIRST:-unknown}, confirmation: ${SECOND:-skipped}" >> "$GITHUB_STEP_SUMMARY"
if [[ $FIRST == healthy || $SECOND == healthy ]]; then
  bash scripts/automation-issue.sh "$title"
  exit 0
fi
if [[ -z $FIRST || -z $SECOND ]]; then
  reason='Monitoramento inconclusivo por falha de execução.'
elif [[ $FIRST == network || $SECOND == network ]]; then
  reason='Falha de conectividade. A indisponibilidade global não foi confirmada.'
else
  reason='Duas verificações falharam em conteúdo, HTTP ou TLS.'
fi
bash scripts/automation-issue.sh "$title" "$reason ($FIRST / $SECOND). [Diagnóstico]($RUN_URL)"
exit 1
