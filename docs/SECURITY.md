# DigitalScope Blog 2.0 — SECURITY

> Phase 0.1 修订：本仓库 = 公开只读应用，**无认证面、无写接口、无上传**。
> 管理侧安全设计（认证/会话/CSRF/上传）保留于 ADMIN_INTEGRATION.md §7（Deferred）。

---

## 1. 威胁模型（Blog Public 的现实面）

| 资产 | 威胁 | 优先级 |
|---|---|---|
| 文章内容（核心资产） | 服务器故障/误删丢失 | 高（备份为主，DEPLOYMENT） |
| 公开页面 | 存储型 XSS（Markdown 内容注入） | **最高** |
| 公开 API | 滥用（搜索抓取/枚举） | 中 |
| 服务器 | SSH/Nginx/依赖漏洞 | 中（DEPLOYMENT 协同） |
| （Admin 集成期威胁：认证/写接口/上传） | （Deferred — Unified Admin） | （ADMIN_INTEGRATION §7） |

## 2. XSS 与 Markdown 安全（重点 —— 本仓库唯一的注入面）

渲染管线末端的强制关卡（ARCHITECTURE §5）：

```
rehype-sanitize（白名单模式，基于默认 schema 收紧）：
· 标签白名单：常规排版 + figure/figcaption/sup/sub/details/kbd/mark
· 禁：script/style/iframe/form/object/embed（iframe 仅 Embed 白名单专门组件处理）
· 属性白名单：className 限代码高亮类集合、href 仅 http(s)/mailto/#/相对，
  src 仅站内 /media/* 与 https 白名单图床
· 协议清洗：javascript:/data: 一律拒绝
· id 限 heading 锚点格式；on* 事件属性全禁
```

- 主题切换等不信任 `dangerouslySetInnerHTML`；唯一例外=管线输出（经过 sanitize）
- Embed（Bilibili/YouTube/CodePen）：域名白名单 + `sandbox` + `referrerPolicy` + 点击加载

## 3. 公开 API 防护

| 接口 | 限制 |
|---|---|
| `/api/search` | 30 req/min/IP（Nginx limit_req + 应用层） |
| 全站 | Nginx 连接级限流兜底 |

无登录、无写接口 → 无暴力破解面、无 CSRF 面、无上传面。

## 4. 媒体直出安全

- 媒体由 Nginx 直接服务 `/media/*`（只读静态文件，无执行权限）
- 文件名/路径服务端生成（hash），无用户输入拼接
- 禁止目录列表；`X-Content-Type-Options: nosniff`

## 5. HTTP 安全响应头（next.config headers + Nginx）

```
Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline'(暂);
  style-src 'self' 'unsafe-inline'; img-src 'self' data: https:;
  font-src 'self'; frame-src https://player.bilibili.com https://www.youtube-nocookie.com
  https://codepen.io; object-src 'none'; base-uri 'self'; frame-ancestors 'none'
  → Phase 7 收紧 nonce 方案
Strict-Transport-Security: max-age=63072000; includeSubDomains; preload
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=()
X-Frame-Options: DENY
```

## 6. 秘密管理（公开端极简）

- 当前仅 `NEXT_PUBLIC_SITE_URL`（非秘密）
- 未来 DB 只读凭据：服务器 `.env`（权限 600，不入 git）
- 日志脱敏：pino redact（cookie/authorization）

## 7. 依赖与供应链

- `npm audit` CI 阻断 high+；月度升级
- 渲染管线核心依赖全官方/明星系（remark/rehype/shiki 生态）

## 8. 验收（Blog Public）

1. 渲染 XSS 用例集（script 标签/事件属性/javascript: 链接/恶意 SVG/嵌套编码）全部被中和
2. 仓库不存在任何认证/写/上传路由（grep 验证）
3. `/api/search` 限速生效（压测验证）
4. securityheaders.com 评级 A 以上（Phase 7 上线后）

---

## 9. Deferred — Unified Administration Center（设计保留，当前不实现）

以下安全设计完整保留于 ADMIN_INTEGRATION.md §7，归属未来统一后台：

- 管理员认证：argon2id 密码 + Passkey（WebAuthn）优先评估
- 服务端 Session（HttpOnly/Secure/SameSite=Lax + 轮换 + 滑动过期）
- 登录暴力破解防护（限速 + 退避 + 告警）
- Admin 写接口 CSRF（Origin 校验 + 双提交 Cookie）
- 上传安全（类型白名单 / sharp 重编码 / EXIF 剥离 / SVG 净化 / hash 路径 / 10MB 上限）
- Admin 中间件守卫与 `no-store` 策略

对应验收用例见 TESTING.md §7（A9）与 ACCEPTANCE_CRITERIA.md Part 2。
