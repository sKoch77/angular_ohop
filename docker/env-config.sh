#!/bin/bash

# This script injects environment variables into the Angular app at runtime
# It creates a JavaScript file that can be loaded before the Angular app starts

set -e

ENV_FILE="/usr/share/nginx/html/assets/env-config.js"

# Escapes a value for a single-quoted JavaScript string, so that no value can break out of the string
js_escape() {
  printf '%s' "$1" | tr -d '\r\n' | sed -e 's/\\/\\\\/g' -e "s/'/\\\\'/g" -e 's/</\\x3c/g'
}

# Returns the origin (scheme + host) of a public URL.
# Invalid or empty values are omitted so that no user-controlled value enters nginx configuration.
origin() {
  local value="$1"
  if printf '%s' "$value" | grep -Eq '^https?://[^/?#]+([/?#]|$)'; then
    printf '%s' "$value" | sed -E 's#^([A-Za-z][A-Za-z0-9+.-]*://[^/?#]+).*#\1#'
  fi
}

API_ORIGIN=$(origin "${DATA_SERVER_BASE_URL}")
KEYCLOAK_ORIGIN=$(origin "${KEYCLOAK_BASE_URL}")

CSP_CONNECT="'self'"
CSP_IMG="'self' data: blob:"
CSP_FRAME="'self'"

if [ -n "$API_ORIGIN" ]; then
  CSP_CONNECT="$CSP_CONNECT $API_ORIGIN"
  CSP_IMG="$CSP_IMG $API_ORIGIN"
fi

if [ -n "$KEYCLOAK_ORIGIN" ]; then
  CSP_CONNECT="$CSP_CONNECT $KEYCLOAK_ORIGIN"
  CSP_FRAME="$CSP_FRAME $KEYCLOAK_ORIGIN"
fi

cat > /etc/nginx/snippets/csp.conf << EOF
add_header Content-Security-Policy-Report-Only "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src $CSP_IMG; font-src 'self'; connect-src $CSP_CONNECT; frame-src $CSP_FRAME; frame-ancestors 'self'; base-uri 'self'; object-src 'none'; form-action 'self'; worker-src 'self' blob:" always;
EOF

cat > $ENV_FILE << EOF
(function (window) {
  window.__env = window.__env || {};

  // Environment variables from Docker
  window.__env.dataServerBaseURL = '$(js_escape "${DATA_SERVER_BASE_URL}")';
  window.__env.locales = '$(js_escape "${LOCALES}")'.split(',');
  window.__env.defaultLocale = '$(js_escape "${DEFAULT_LOCALE}")';
  window.__env.senderMailAddresses = '$(js_escape "${SENDER_MAIL_ADDRESSES}")'.split(',');

  // Keycloak configuration
  window.__env.keycloak = {
    baseUrl: '$(js_escape "${KEYCLOAK_BASE_URL}")',
    realm: '$(js_escape "${KEYCLOAK_REALM}")',
    client: '$(js_escape "${KEYCLOAK_CLIENT}")',
    pkceMethod: '$(js_escape "${KEYCLOAK_PKCE_METHOD}")'
  };
}(this));
EOF

echo "Environment configuration file created at $ENV_FILE"
