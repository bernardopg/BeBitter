#!/usr/bin/env bash
set -euo pipefail
host=bebitterbebetter.com.br
site=https://$host
result=healthy
bash scripts/check-site.sh "$site" || {
  case $? in
    6|7|28|52|56) result=network ;;
    *) result=content ;;
  esac
}
if [[ $result == healthy ]]; then
  result=tls
  for wait in 0 3 8; do
    sleep "$wait"
    if timeout 15 openssl s_client -servername "$host" -connect "$host:443" -verify_return_error -verify_hostname "$host" </dev/null |
      openssl x509 -noout -enddate -checkend 1209600; then
      result=healthy
      break
    fi
  done
fi
echo "result=$result" >> "$GITHUB_OUTPUT"
if [[ $result != healthy ]]; then
  echo "::warning::Probe failed ($result)"
  getent ahosts "$host" || true
  for family in 4 6; do
    curl "-$family" -sS --max-time 12 -o /dev/null -w "IPv$family ip=%{remote_ip} status=%{http_code} dns=%{time_namelookup} tcp=%{time_connect} tls=%{time_appconnect} total=%{time_total}\n" "$site/" || true
  done
fi
