#!/usr/bin/env bash
# DigitalScope Blog —— 每日备份（DB / 媒体 / Markdown 导出）
# 建议以 cron 执行：30 3 * * * /var/www/blog/current/scripts/backup.sh >> /var/log/blog-backup.log 2>&1
set -euo pipefail

BACKUP_ROOT="/var/backups/blog"
DATE="$(date +%Y%m%d)"
REMOTE_TARGET="${BACKUP_REMOTE_TARGET:-}"   # 可选：rsync 异地目标（R2/另一主机）

mkdir -p "${BACKUP_ROOT}/${DATE}"

echo "==> 数据库"
mysqldump --single-transaction --routines blog \
  | gzip > "${BACKUP_ROOT}/${DATE}/db.sql.gz"

echo "==> 媒体与内容"
rsync -a /var/www/blog/shared/media/ "${BACKUP_ROOT}/${DATE}/media/"
rsync -a /var/www/blog/current/content/ "${BACKUP_ROOT}/${DATE}/content/"

echo "==> 本地保留 7 天"
find "${BACKUP_ROOT}" -maxdepth 1 -type d -mtime +7 -exec rm -rf {} +

if [ -n "${REMOTE_TARGET}" ]; then
  echo "==> 同步异地（保留由远端策略决定）"
  rsync -a "${BACKUP_ROOT}/${DATE}/" "${REMOTE_TARGET}/${DATE}/"
fi

echo "==> 备份完成：${BACKUP_ROOT}/${DATE}"
echo "!!! 每季度执行一次恢复演练（DEPLOYMENT §5）：新机 + 最新备份 → 30 分钟内可访问"
