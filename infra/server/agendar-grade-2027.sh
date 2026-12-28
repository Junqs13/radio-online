#!/usr/bin/env bash
# Agenda a grade 2027 para entrar no ar sozinha em 1º de janeiro de 2027, às 00:00 de Brasília.
# Rode uma vez no servidor, depois do deploy:
#   sudo /opt/radio-online/infra/server/agendar-grade-2027.sh
# O agendamento sobrevive a reinícios do servidor; se ele estiver desligado na virada, a troca acontece ao ligar.
# Ver o agendamento:   systemctl list-timers grade-2027.timer
# Cancelar:            sudo systemctl disable --now grade-2027.timer
# Aplicar agora:       sudo /opt/radio-online/infra/server/aplicar-grade-2027.sh
# O que aconteceu na virada fica em /var/log/grade-2027.log
set -euo pipefail
AQUI="$(cd "$(dirname "$0")" && pwd)"
chmod +x "$AQUI/aplicar-grade-2027.sh"
cat > /etc/systemd/system/grade-2027.service <<UNIT
[Unit]
Description=Grade 2027 da Antena Rock
After=docker.service
Requires=docker.service

[Service]
Type=oneshot
ExecStart=$AQUI/aplicar-grade-2027.sh
StandardOutput=append:/var/log/grade-2027.log
StandardError=append:/var/log/grade-2027.log
UNIT
cat > /etc/systemd/system/grade-2027.timer <<UNIT
[Unit]
Description=Troca a grade da Antena Rock na virada de 2027

[Timer]
OnCalendar=2027-01-01 00:00:00 America/Sao_Paulo
AccuracySec=1s
Persistent=true

[Install]
WantedBy=timers.target
UNIT
systemctl daemon-reload
systemctl enable --now grade-2027.timer
systemctl list-timers grade-2027.timer --no-pager
