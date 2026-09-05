#!/usr/bin/env bash
# DigitalScope Blog —— 部署脚本（DEPLOYMENT.md §2）
# 用法：本地执行 ./scripts/deploy.sh <user@server>
# 前提：服务器已按 deploy/nginx.conf.example 配置好 Nginx 与目录结构
set -euo pipefail

SERVER="${1:?用法: ./scripts/deploy.sh user@server}"
REMOTE_DIR="/var/www/blog"
RELEASE="$(date +%Y%m%d%H%M%S)"

echo "==> 构建产物"
npm ci
npm run lint && npm run typecheck && npm run test -- --run && npm run build

echo "==> 同步到服务器 ${SERVER}:${REMOTE_DIR}/releases/${RELEASE}"
ssh "${SERVER}" "mkdir -p ${REMOTE_DIR}/releases/${RELEASE}"
rsync -az --delete \
  .next/standalone/ \
  "${SERVER}:${REMOTE_DIR}/releases/${RELEASE}/standalone/"
rsync -az \
  .next/static/ \
  "${SERVER}:${REMOTE_DIR}/releases/${RELEASE}/standalone/.next/static/"
rsync -az \
  public/ content/ \
  "${SERVER}:${REMOTE_DIR}/releases/${RELEASE}/standalone/"

echo "==> 切换 current 并重载"
ssh "${SERVER}" "
  set -e
  cd ${REMOTE_DIR}/releases/${RELEASE}/standalone
  [ -f .env ] || cp ${REMOTE_DIR}/shared/.env ./.env 2>/dev/null || true
  ln -sfn ${REMOTE_DIR}/releases/${RELEASE}/standalone ${REMOTE_DIR}/current
  cd ${REMOTE_DIR}/current
  pm2 reload ecosystem.config.js --env production || pm2 start ecosystem.config.js --env production
  sleep 3
  curl -fsS http://127.0.0.1:3000/api/health >/dev/null && echo '✓ 健康检查通过' || { echo '✗ 健康检查失败，回滚'; ln -sfn \$(ls -d ${REMOTE_DIR}/releases/*/\standalone | tail -2 | head -1) ${REMOTE_DIR}/current; pm2 reload all; exit 1; }
"

echo "==> 完成：${RELEASE}"
