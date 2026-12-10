#!/usr/bin/env bash
# Creates a self-signed HTTPS certificate so tablets on the local network can use the camera.
# Usage: ./make-cert.sh [extra-ip-or-hostname ...]
set -e
cd "$(dirname "$0")"
mkdir -p certs
SAN="DNS:localhost,IP:127.0.0.1"
for ip in $(hostname -I 2>/dev/null); do SAN="$SAN,IP:$ip"; done
for extra in "$@"; do
  if [[ "$extra" =~ ^[0-9.]+$ ]]; then SAN="$SAN,IP:$extra"; else SAN="$SAN,DNS:$extra"; fi
done
openssl req -x509 -newkey rsa:2048 -nodes -days 825 \
  -keyout certs/key.pem -out certs/cert.pem \
  -subj "/CN=Alla Brasiliana local server" -addext "subjectAltName=$SAN"
echo "Certificate created for: $SAN"
echo "Restart the server: it will now use HTTPS."
