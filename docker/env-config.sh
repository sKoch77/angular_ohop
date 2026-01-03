#!/bin/bash

# This script injects environment variables into the Angular app at runtime
# It creates a JavaScript file that can be loaded before the Angular app starts

set -e

ENV_FILE="/usr/share/nginx/html/assets/env-config.js"

cat > $ENV_FILE << EOF
(function (window) {
  window.__env = window.__env || {};

  // Environment variables from Docker
  window.__env.dataServerBaseURL = '${DATA_SERVER_BASE_URL}';
  window.__env.locales = '${LOCALES}'.split(',');
  window.__env.defaultLocale = '${DEFAULT_LOCALE}';
  window.__env.senderMailAddresses = '${SENDER_MAIL_ADDRESSES}'.split(',');

  // Keycloak configuration
  window.__env.keycloak = {
    baseUrl: '${KEYCLOAK_BASE_URL}',
    realm: '${KEYCLOAK_REALM}',
    client: '${KEYCLOAK_CLIENT}',
    pkceMethod: '${KEYCLOAK_PKCE_METHOD}'
  };
}(this));
EOF

echo "Environment configuration file created at $ENV_FILE"
