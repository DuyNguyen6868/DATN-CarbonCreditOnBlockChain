#!/bin/sh
# Ghi danh sách IP hiện hành của Cloudflare vào nginx/cloudflare.conf. Chạy lại định kỳ (ví dụ hằng tuần).
set -eu
cd "$(dirname "$0")"
tmp=$(mktemp)
{
  echo "# Sinh bởi update-cloudflare-ips.sh lúc $(date -u +%Y-%m-%dT%H:%M:%SZ)"
  for v in 4 6; do
    curl -fsS "https://www.cloudflare.com/ips-v$v" | tr -s '[:space:]' '\n' | grep -E '^[0-9a-fA-F:.]+/[0-9]+$' |
      sed 's/.*/set_real_ip_from &;/'
  done
  echo "real_ip_header CF-Connecting-IP;"
} > "$tmp"
[ "$(grep -c set_real_ip_from "$tmp")" -ge 10 ] || { echo "Danh sách IP bất thường, giữ nguyên tệp cũ" >&2; rm -f "$tmp"; exit 1; }
cat "$tmp" > nginx/cloudflare.conf
rm -f "$tmp"
echo "Đã cập nhật; nạp lại: docker compose -f docker-compose.prod.yml restart nginx"
