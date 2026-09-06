# DigitalScope Blog 2.0 — DEPLOYMENT

---

## 1. 生产拓扑

```
Ubuntu 22.04 LTS（单机）
├─ Nginx 1.18+          # TLS 终止 / HTTP2 / 静态资源 / 限流
├─ Node.js ≥20 (PM2)    # Next.js standalone ×2 cluster（仅 Public Application）
├─ MySQL 8              # 本机 socket / 127.0.0.1，仅本机可连（公开端只读）
├─ /var/www/blog/media  # 媒体文件（Nginx 直出，只读）
└─ Certbot              # Let's Encrypt 证书自动续期
域名：blog.<主域名>（A 记录 → 服务器 IP）
```

> Phase 0.1：Blog 只部署 Public Application。管理后台（Unified Admin）为
> 未来独立项目、独立部署；本部署方案不含任何 Admin 假设。

## 2. 构建与发布流程

```
本地/CI：
  npm ci → lint → typecheck → test → next build (standalone)
  产物：.next/standalone + .next/static + public + media 清单
部署（rsync over SSH，脚本 scripts/deploy.sh）：
  1. rsync 产物 → /var/www/blog/releases/<ts>/
  2. ln -sfn releases/<ts> current（原子切换）
  3. prisma migrate deploy
  4. pm2 reload dsl-blog（零停机：cluster 滚动重启；端口 3100）
  5. 健康检查 /api/health（失败自动回滚 symlink）
回滚：ln -sfn releases/<旧ts> current && pm2 reload
```

- 环境变量：`NODE_ENV=production`、`NEXT_PUBLIC_SITE_URL`、
  DB 只读凭据（Phase 3 起）。（无任何 Session/管理秘密 —— 本仓库无认证面）
- 数据库迁移永远 `migrate deploy`（不 `db push`）
- 发布后抽查：首页/文章/搜索/RSS + Lighthouse 抽测

## 3. Nginx 要点（与 ARCHITECTURE/SECURITY 对齐）

- TLS 1.2/1.3，OCSP stapling，HSTS（SECURITY §6 头集）
- gzip：html/css/js/svg/xml；brotli 可选
- `/media/` 与 `/_next/static/`：`expires max, immutable`，`add_header Cache-Control public`
- `client_max_body_size 10m`（与上传限制对齐）
- `limit_req zone=search burst=30`；日志按天切割
- HTTP→HTTPS 与裸域名跳转 canonical 化

## 4. PM2

- `ecosystem.config.js`：cluster mode `instances: 2, max_memory_restart: 512M`
- 日志：pino JSON → `~/.pm2/logs`，logrotate（weekly, rotate 8）
- 开机自启：`pm2 startup systemd`

## 5. 备份与恢复（文章是核心资产，必须演练）

| 对象 | 方案 | 频率 |
|---|---|---|
| MySQL | `mysqldump --single-transaction` → gzip → 本地保留 7 天 + 异地（R2/另一主机）30 天 | 每日 03:30 |
| 媒体 | rsync 增量 → 异地 | 每日 |
| Markdown 导出 | CONTENT_MODEL §6 导出器 → git 仓库 push 私有远端 | 每日（发布动作额外触发） |
| 配置 | nginx/pm2/.env.example(脱敏)/crontab 入 git | 变更即提交 |
| 恢复演练 | 每季度：全新机从最近备份 30 分钟内恢复可访问 | 季度 |

- cron 全部集中 `/etc/cron.d/blog-*`，脚本幂等 + 失败邮件/webhook 告警

## 6. 监控与运维

- 存活：UptimeRobot（免费档）打 `/api/health`
- 磁盘/内存：简单 cron 阈值告警（>85% 通知）；PM2 内存重启兜底
- 日志排障：`pm2 logs` + Nginx access 分析（goaccess 月度）

## 7. 验收（Phase 7）

1. 全新服务器按文档从零部署成功（脚本化，步骤 < 30min）
2. HTTPS A+（ssllabs）、securityheaders.com ≥ A
3. 部署零停机（发布期间 `/api/health` 不间断 200）
4. 恢复演练通过（DB+media+导出三元齐备可还原）
5. 证书自动续期演练（`certbot renew --dry-run`）
