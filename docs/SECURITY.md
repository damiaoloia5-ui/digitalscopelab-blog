# DigitalScope Blog 2.0 — SECURITY

---

## 1. 威胁模型（单作者博客的现实面）

| 资产 | 威胁 | 优先级 |
|---|---|---|
| 文章内容（核心资产） | 误删/勒索/服务器故障丢失 | 高（备份为主） |
| Studio 会话 | Cookie 窃取/CSRF/暴力破解 | 高 |
| 公开页面 | 存储型 XSS（Markdown 内容） | 高 |
| 上传 | 恶意文件（SVG XSS/超大文件/路径穿越） | 高 |
| API | 滥用（搜索抓取/枚举） | 中 |
| 服务器 | SSH/Nginx/依赖漏洞 | 中（DEPLOYMENT 协同） |

## 2. 认证与会话（Phase 4）

- 密码：argon2id（内存 64MB/迭代 3）；单管理员账号，用户名不公开
- 优先评估 **Passkey（WebAuthn）**：无密码可钓鱼，单用户成本低 → 决策：Phase 4 密码先行，Phase 8 加 Passkey
- Session：服务端会话表（id/userId/expiresAt/rotatedAt）+ Cookie：
  `HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=7d`，登录时 rotate（防 fixation）
- 登录限速：IP 维度 5 次/15min（锁定退避 + 日志告警）；Nginx `limit_req` 双保险
- middleware：`/studio/**` 与 `/api/(preview|upload)` 校验会话；公开 API 白名单放行

## 3. CSRF

- Server Actions：Next 内建 Origin 校验（同源 action id）—— 保持启用，不自禁
- `/api/*` 写接口：双提交 Cookie（`x-csrf-token`）+ Origin 白名单校验
- Cookie `SameSite=Lax` 已挡跨站携带；敏感动作（删除/发布）二次确认在 UI 层

## 4. XSS 与 Markdown 安全（重点）

渲染管线末端的强制关卡（ARCHITECTURE §5）：

```
rehype-sanitize（白名单模式，基于默认 schema 收紧）：
· 标签白名单：常规排版 + figure/figcaption/sup/sub/details/kbd/mark
· 禁：script/style/iframe/form/object/embed（iframe 仅 Embed 白名单专门组件处理）
· 属性白名单：className 限代码高亮类集合、href 仅 http(s)/mailto/#/相对，
  src 仅站内 /media/* 与 https 白名单图床
· 协议清洗：javascript:/data: 一律拒绝（data:image 仅上传管线生成时允许）
· id 限 heading 锚点格式；on* 事件属性全禁
```

- 主题切换等不信任 `dangerouslySetInnerHTML`；唯一例外=管线输出（经过 sanitize）
- Embed（Bilibili/YouTube/CodePen）：域名白名单 + `sandbox` + `referrerPolicy` + 点击加载（静态封面）

## 5. 上传安全

- 类型白名单：jpeg/png/webp/avif/gif/svg（SVG 强制 sanitize：`sanitize-svg` 或服务端重绘为 PNG）
- 服务端重编码（sharp）—— 原始字节不直接落地；EXIF 剥离
- 大小限制 10MB（Nginx `client_max_body_size` 对齐）；MIME 嗅探（magic bytes）而非信任扩展名
- 存储键：服务端生成（`yyyy/mm/<hash>.webp`），用户输入永不进路径（防穿越）
- 上传接口仅 Session + 限速（60/min）

## 6. HTTP 安全响应头（next.config headers + Nginx）

```
Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline'(暂);
  style-src 'self' 'unsafe-inline'; img-src 'self' data: https:;
  font-src 'self'; frame-src https://player.bilibili.com https://www.youtube-nocookie.com
  https://codepen.io; object-src 'none'; base-uri 'self'; frame-ancestors 'none'
  → Phase 7 收紧 nonce 方案（目标 script-src 'self' 'nonce-xxx'）
Strict-Transport-Security: max-age=63072000; includeSubDomains; preload
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=()
X-Frame-Options: DENY
```

## 7. 速率限制与滥用防护

| 接口 | 限制 |
|---|---|
| `/api/search` | 30 req/min/IP（Nginx limit_req） |
| 登录 | 5 次/15min |
| 上传 | 60/min |
| 全站 | Nginx 连接级限流（connection limit）兜底 |

## 8. 秘密管理

- 秘密仅存服务器 `.env`（权限 600，不入 git）；`examples/.env.example` 提供清单
- 分类：DB 凭据 / Session secret（≥32B 随机）/ 未来（R2/Meilisearch/Umami）key
- 日志脱敏：pino redact（cookie/authorization/password）

## 9. 依赖与供应链

- `npm audit` CI 阻断 high+；Renovate/手动月度升级
- 锁定 Node/Next 主版本节奏；不引无人维护包（渲染管线核心依赖全明星/官方系）

## 10. 验收

1. 渲染 XSS 用例集（script 标签/事件属性/javascript: 链接/恶意 SVG/嵌套编码）全部被中和
2. 未认证访问 `/studio/*` 与 `/api/preview` 全部 302/401
3. CSRF：跨站表单提交 Server Action 被拒（Origin 校验）
4. 上传：超限/伪造扩展名/恶意 SVG 全部拒绝且不落地
5. securityheaders.com 评级 A 以上（Phase 7 上线后）
