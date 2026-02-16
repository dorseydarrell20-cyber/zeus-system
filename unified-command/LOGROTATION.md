# Unified Command - Log Rotation Configuration
# For PM2, use: pm2 install pm2-logrotate

# Or standalone logrotate config (add to /etc/logrotate.d/unified-command):
#
# /home/zeus/clawd/unified-command/logs/*.log {
#   daily
#   rotate 7
#   compress
#   delaycompress
#   missingok
#   notifempty
#   create 0640 zeus zeus
#   postrotate
#     pm2 restart unified-command 2>/dev/null || true
#   endscript
# }

# Quick PM2 setup:
# pm2 install pm2-logrotate
# pm2 set pm2-logrotate:max_size 50M
# pm2 set pm2-logrotate:retain 7
# pm2 set pm2-logrotate:compress true
# pm2 set pm2-logrotate:dateFormat YYYY-MM-DD_HH-mm-ss

