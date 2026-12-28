#!/usr/bin/env bash
# Troca a grade da rádio pela grade 2027 (infra/server/grade-2027.sql).
# Antes, guarda uma cópia da grade atual em /var/backups/grade-antes-2027.sql para poder voltar.
# Quem chama este script é o agendamento de agendar-grade-2027.sh, na virada do ano.
set -euo pipefail
cd "$(dirname "$0")/../.."
DC="docker compose -f docker-compose.prod.yml"
mkdir -p /var/backups
echo "$(date '+%F %T') guardando a grade atual"
$DC exec -T postgres sh -c 'pg_dump -U "$POSTGRES_USER" -d "$POSTGRES_DB" --data-only -t "\"Program\"" -t "\"ProgramSlot\""' > /var/backups/grade-antes-2027.sql
echo "$(date '+%F %T') aplicando a grade 2027"
$DC exec -T postgres sh -c 'psql -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$POSTGRES_DB"' < infra/server/grade-2027.sql
echo "$(date '+%F %T') grade 2027 no ar"
