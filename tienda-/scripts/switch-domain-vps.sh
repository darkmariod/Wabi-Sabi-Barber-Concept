#!/bin/sh
# Moves the store on the current VPS (Dokploy's Traefik in front of PrestaShop) to the owner's
# domain, keeping the old address working so nothing breaks during the switch.
#
#   sh /opt/natufitness/scripts/switch-domain-vps.sh tienda.com
#
# Before running: in Cloudflare (or the domain's DNS) create A records for the domain and www
# pointing to this server. With the Cloudflare proxy on, set SSL/TLS to "Full (strict)".
# Steps:
#   1. Backs up and rewrites /etc/dokploy/traefik/dynamic/natufitness.yml so Traefik answers for
#      the new domain, www.<domain> and the old address (Traefik reloads it by itself and gets
#      the HTTPS certificate).
#   2. Waits until https://<domain> answers.
#   3. Moves the shop to the new domain (scripts/change-domain.php): links, SSL, caches.
# Run as root on the VPS. Rollback: copy the .bak file back over natufitness.yml and run
# change-domain.php with the old domain.
set -eu

DOMAIN=$(printf '%s' "${1:-}" | tr 'A-Z' 'a-z' | sed -e 's#^https\?://##' -e 's#/.*##' -e 's#^www\.##')
case "$DOMAIN" in
  ""|*[!a-z0-9.-]*|.*|*.) echo "Usage: sh scripts/switch-domain-vps.sh tienda.com" >&2; exit 2 ;;
esac

PROJECT_DIR=/opt/natufitness
ROUTE=/etc/dokploy/traefik/dynamic/natufitness.yml
OLD=$(sed -n 's/.*rule: Host(`\([^`]*\)`).*/\1/p' "$ROUTE" | head -1)
[ -n "$OLD" ] || { echo "FAILED: could not read the current host from $ROUTE" >&2; exit 1; }

echo "==> DNS check"
SERVER_IP=$(curl -s -4 https://ifconfig.me || true)
for host in "$DOMAIN" "www.$DOMAIN"; do
  echo "    $host -> $(getent hosts "$host" | awk '{print $1}' | head -1) (server: ${SERVER_IP:-unknown}; Cloudflare proxy shows its own IPs)"
done

echo "==> Traefik route: $OLD -> $DOMAIN (old address keeps working)"
cp "$ROUTE" "$ROUTE.bak-$(date +%Y%m%d-%H%M%S)"
RULE="Host(\`$DOMAIN\`) || Host(\`www.$DOMAIN\`) || Host(\`$OLD\`)"
sed -i "s#^\( *rule: \).*#\1$RULE#" "$ROUTE"
grep -n 'rule:' "$ROUTE"

echo "==> Waiting for https://$DOMAIN (certificate)"
i=0
until [ "$(curl -s -o /dev/null -w '%{http_code}' "https://$DOMAIN/" || true)" != "000" ]; do
  i=$((i + 1))
  [ "$i" -le 30 ] || { echo "FAILED: https://$DOMAIN does not answer yet (DNS or certificate). Shop domain NOT changed." >&2; exit 1; }
  sleep 10
done

echo "==> Moving the shop to $DOMAIN"
cd "$PROJECT_DIR"
docker compose exec -T -u www-data prestashop php /opt/natufitness/scripts/change-domain.php --domain="$DOMAIN" --ssl=1
echo "OK https://$DOMAIN/ (panel: https://$DOMAIN/admin-nf/)"
