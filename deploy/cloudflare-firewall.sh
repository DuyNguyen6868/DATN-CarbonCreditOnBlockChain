#!/bin/sh
# Chỉ cho các dải IP của Cloudflare vào cổng 80, 443. Dùng chuỗi DOCKER-USER vì cổng do Docker mở bỏ qua luật của ufw.
# Danh sách IP lấy từ nginx/cloudflare.conf (chạy update-cloudflare-ips.sh trước). Không đụng tới cổng 22.
# Dùng: sudo ./cloudflare-firewall.sh        Gỡ: sudo ./cloudflare-firewall.sh off
set -eu
cd "$(dirname "$0")"
IF=$(ip route show default | awk '{print $5; exit}')
JUMP="-i $IF -p tcp -m conntrack --ctdir ORIGINAL -m multiport --dports 8080,8443 -j CF-ONLY"

iptables -N DOCKER-USER 2>/dev/null || true
while iptables -C DOCKER-USER $JUMP 2>/dev/null; do iptables -D DOCKER-USER $JUMP; done
[ "${1:-on}" = off ] && { echo "Đã gỡ giới hạn"; exit 0; }

ips=$(sed -n 's/^set_real_ip_from \([0-9.]*\/[0-9]*\);$/\1/p' nginx/cloudflare.conf)
[ "$(echo "$ips" | wc -l)" -ge 10 ] || { echo "nginx/cloudflare.conf chưa có danh sách IP, chạy update-cloudflare-ips.sh" >&2; exit 1; }

iptables -N CF-ONLY 2>/dev/null || iptables -F CF-ONLY
for ip in $ips; do iptables -A CF-ONLY -s "$ip" -j RETURN; done
iptables -A CF-ONLY -j DROP
iptables -I DOCKER-USER $JUMP
echo "Đã giới hạn cổng 80, 443 cho $(echo "$ips" | wc -l) dải IP của Cloudflare"
