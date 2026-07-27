#!/bin/bash
set -e

wait_for() {
    local host="$1"
    local port="$2"
    local name="$3"

    echo "Esperando a que ${name} (${host}:${port}) esté disponible..."

    until nc -z "$host" "$port"; do
        sleep 1
    done

    echo "${name} está disponible."
}

wait_for "${DB_HOST:-postgres}" "${DB_PORT:-5432}" "PostgreSQL"
wait_for "${REDIS_HOST:-redis}" "${REDIS_PORT:-6379}" "Redis"

# Only one container (the web backend) should run migrations/seeders on boot —
# with the queue worker sharing this same image and entrypoint, both starting
# at once used to race the same `php artisan migrate`, occasionally tripping
# "column already exists" when they applied the same pending migration twice.
if [ "${SKIP_MIGRATIONS:-false}" != "true" ]; then
    php artisan config:clear
    php artisan migrate --force
    php artisan db:seed --force
fi

exec "$@"
