#!/bin/bash
set -e

CERT_DIR="$(dirname "$0")/nginx/certs"
mkdir -p "$CERT_DIR"

if [ -f "$CERT_DIR/selfsigned.crt" ] && [ -f "$CERT_DIR/selfsigned.key" ]; then
    echo "Certificates already exist in $CERT_DIR"
    echo "Delete them first if you want to regenerate."
    exit 0
fi

echo "Generating self-signed SSL certificate..."

openssl req -x509 -nodes -days 365 \
    -newkey rsa:2048 \
    -keyout "$CERT_DIR/selfsigned.key" \
    -out "$CERT_DIR/selfsigned.crt" \
    -subj "/C=US/ST=Local/L=Local/O=DataValidator/CN=localhost" \
    -addext "subjectAltName=IP:10.0.0.6,IP:127.0.0.1,DNS:localhost"

echo "Certificates generated:"
echo "  $CERT_DIR/selfsigned.crt"
echo "  $CERT_DIR/selfsigned.key"
