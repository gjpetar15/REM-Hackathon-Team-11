# syntax=docker/dockerfile:1
#
# REM INVEST on Vercel's Container runtime (vercel.json): FrankenPHP serves
# Laravel from /app/public. Vercel builds this file from the repository and
# injects the environment variables when the container starts, so no .env
# is ever copied in (.dockerignore).

# 1. PHP with the extensions the app uses (pdo_pgsql for Supabase).
FROM dunglas/frankenphp:1-php8.4-bookworm AS base
RUN install-php-extensions pdo_pgsql intl zip opcache bcmath gmp
WORKDIR /app

# 2. PHP dependencies, without the dev tools.
FROM base AS vendor
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer
COPY composer.json composer.lock ./
RUN composer install --no-dev --no-interaction --no-progress --prefer-dist --no-scripts --no-autoloader
COPY . .
RUN composer dump-autoload --no-dev --classmap-authoritative --no-scripts

# 3. Front end. Vite needs PHP as well: Wayfinder writes the route helpers
#    with `php artisan wayfinder:generate` during the build.
FROM vendor AS assets
COPY --from=node:22-bookworm-slim /usr/local/bin/node /usr/local/bin/node
COPY --from=node:22-bookworm-slim /usr/local/lib/node_modules /usr/local/lib/node_modules
RUN ln -s /usr/local/lib/node_modules/npm/bin/npm-cli.js /usr/local/bin/npm \
    && ln -s /usr/local/lib/node_modules/npm/bin/npx-cli.js /usr/local/bin/npx
# The browser tab title ("… - REM INVEST") is baked in at build time.
ENV VITE_APP_NAME="REM INVEST"
RUN npm ci --no-audit --no-fund && npm run build

# 4. What runs: the app, its vendor folder and the built assets.
FROM base
ENV PORT=80 \
    APP_ENV=production \
    APP_DEBUG=false \
    LOG_CHANNEL=stderr \
    SESSION_DRIVER=database \
    CACHE_STORE=database \
    QUEUE_CONNECTION=sync

# Production php.ini; the code never changes inside the image, so OPcache
# can skip checking files for changes.
RUN cp "$PHP_INI_DIR/php.ini-production" "$PHP_INI_DIR/php.ini" \
    && { \
        echo 'opcache.enable=1'; \
        echo 'opcache.validate_timestamps=0'; \
        echo 'opcache.memory_consumption=128'; \
        echo 'opcache.max_accelerated_files=20000'; \
        echo 'upload_max_filesize=8M'; \
        echo 'post_max_size=10M'; \
        echo 'expose_php=Off'; \
    } > "$PHP_INI_DIR/conf.d/zz-rem.ini"

COPY --from=vendor /app /app
COPY --from=assets /app/public/build /app/public/build
COPY Caddyfile /etc/frankenphp/Caddyfile

# Runs as www-data; port 80 needs the bind capability. Laravel writes only to
# storage/ and bootstrap/cache (per container: sessions and cache live in the
# database, uploads in Supabase Storage).
RUN mkdir -p storage/framework/cache/data storage/framework/sessions storage/framework/views storage/logs bootstrap/cache \
    && chown -R www-data:www-data storage bootstrap/cache /config/caddy /data/caddy \
    && (command -v setcap >/dev/null || (apt-get update && apt-get install -y --no-install-recommends libcap2-bin && rm -rf /var/lib/apt/lists/*)) \
    && setcap CAP_NET_BIND_SERVICE=+eip /usr/local/bin/frankenphp

USER www-data
EXPOSE 80
CMD ["frankenphp", "run", "--config", "/etc/frankenphp/Caddyfile"]
