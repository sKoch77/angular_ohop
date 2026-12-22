# Stage 1: Build the Angular application
# UC-002 BR-003: Node.js is the newest LTS version the target Angular version supports (.nvmrc).
FROM node:26-alpine AS build

# Set working directory
WORKDIR /app

# Copy package.json and package-lock.json
COPY package*.json ./

# Install dependencies
RUN npm ci

# Copy only the build inputs, never the whole context (.git holds the push credentials of the release workflow)
COPY angular.json tsconfig.json tsconfig.app.json ./
COPY src ./src

# Build the application for production
RUN npm run build -- --configuration production

# Stage 2: Serve the application using Nginx
FROM nginx:alpine

# Install bash for environment variable substitution
RUN apk add --no-cache bash

# Copy the built application from the build stage
COPY --from=build /app/dist/angular/browser /usr/share/nginx/html

# Copy env-config.sh script and convert CRLF to LF (Windows compatibility)
COPY docker/env-config.sh /docker-entrypoint.d/40-env-config.sh
RUN sed -i 's/\r$//' /docker-entrypoint.d/40-env-config.sh && chmod +x /docker-entrypoint.d/40-env-config.sh

# Security headers, included by the server configuration below
COPY docker/security-headers.conf /etc/nginx/snippets/security-headers.conf
COPY docker/csp.conf /etc/nginx/snippets/csp.conf

# Configure Angular routing with Nginx
RUN echo 'server {\
    listen 80;\
    server_name _;\
    server_tokens off;\
    root /usr/share/nginx/html;\
    index index.html;\
    include /etc/nginx/snippets/security-headers.conf;\
    location / {\
        try_files $uri $uri/ /index.html;\
    }\
    # Enable gzip compression\
    gzip on;\
    gzip_min_length 1000;\
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript;\
    # index.html and scripts without a content hash in the file name are revalidated on every load\
    location ~ ^/(index\.html|theme-init\.js|silent-refresh\.js|assets/env-config\.js)$ {\
        add_header Cache-Control "no-cache";\
        include /etc/nginx/snippets/security-headers.conf;\
    }\
    # Cache static assets\
    location ~* \.(jpg|jpeg|png|gif|ico|svg|css|js|woff|woff2|ttf|eot)$ {\
        expires 1y;\
        add_header Cache-Control "public, max-age=31536000, immutable";\
        include /etc/nginx/snippets/security-headers.conf;\
    }\
}' > /etc/nginx/conf.d/default.conf

# Expose port 80
EXPOSE 80

# Start Nginx server
CMD ["nginx", "-g", "daemon off;"]
