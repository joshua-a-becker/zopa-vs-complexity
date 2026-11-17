#!/bin/bash
# Caddy HTTPS Setup Script — run locally; executes on the remote server
set -e

source ./server_settings.sh

ssh -i "$SSH_KEY_PATH" -o StrictHostKeyChecking=no "$REMOTE_USER@$IP_ADDRESS" "sudo bash -s" << 'REMOTE'
set -e
echo "Updating Caddy reverse proxy..."

cat > /etc/caddy/Caddyfile << 'EOF'
challenge.negotiation.education {
    reverse_proxy localhost:3000
}
negotiation.socialscience.app {
    reverse_proxy localhost:3000
}
EOF

cat /etc/caddy/Caddyfile

systemctl enable caddy
systemctl reload caddy || systemctl restart caddy
systemctl status caddy --no-pager

echo "Caddy update completed!"
REMOTE