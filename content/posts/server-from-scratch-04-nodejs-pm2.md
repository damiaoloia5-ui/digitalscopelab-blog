---
title: 从零搭建个人服务器（04）：Node.js 与 PM2
slug: server-from-scratch-04-nodejs-pm2
kind: article
description: 完整记录 Node.js 生产环境部署与 PM2 守护配置：进程守护、集群模式、开机自启与日志管理。
date: 2026-09-05
updatedDate: 2026-09-06
category: Server
tags: [nodejs, pm2, deploy]
featured: true
series: server-from-scratch
seriesOrder: 4
---

服务器跑起来之后，最重要的问题就从「能不能访问」变成了「挂了怎么办」。这一篇记录 Node.js 进程守护与反向代理的完整配置——目标是：**重启机器之后，一切自动恢复**。

先说结论：不要用 `node app.js` 直接对外。用 PM2 守护进程、Nginx 反代 80/443、`pm2 startup` 接管开机自启。

## 运行时选择

Node.js 选择 LTS 版本（≥20），通过 NodeSource 源安装，避免 Ubuntu 仓库里的古老版本：

```bash
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt-get install -y nodejs
node -v # v22.x
```

:::note
以下命令均以 `deploy` 用户执行，涉及特权操作时使用 `sudo`。
更符合最小权限原则，SSH 也只开放密钥登录。
:::

## 进程守护

PM2 的核心价值是：崩溃自动重启、集群模式利用多核、日志管理。最小可用的启动命令：

```bash title="deploy.sh" {2}
pm2 start dist/server.js --name blog
pm2 save                    # 保存进程列表
pm2 startup systemd         # 生成开机自启脚本
```

> 把「重启后自动恢复」写进部署验收清单——它是最容易被忽略、又最容易在半夜出问题的一环。

### 配置文件

项目内维护 `ecosystem.config.js`，比命令行参数更可追溯：

```js title="ecosystem.config.js" {4,6}
module.exports = {
  apps: [{
    name: "blog",
    script: "dist/server.js",
    instances: 2,
    exec_mode: "cluster",
    max_memory_restart: "512M",
  }],
}
```

:::tip
`pm2 logs blog --lines 100` 可以快速回看最近日志；配合 logrotate 每周切割，避免磁盘被日志吃满。
:::

### 集群还是单进程

| 场景 | 建议 | 原因 |
|---|---|---|
| 纯 API / SSR 服务 | cluster × CPU 核数 | 吞吐量线性提升 |
| 内部状态多的服务 | fork 单实例 | 共享内存语义简单 |
| 定时任务进程 | fork 单实例 | 避免重复执行 |

## Nginx 反向代理

Nginx 负责 TLS、压缩与静态资源，Node 只处理动态请求。整体链路如下：

```mermaid
graph LR
    U[Visitor] -->|HTTPS :443| N[Nginx]
    N -->|proxy_pass :3000| P1[PM2 cluster #1]
    N -->|proxy_pass :3000| P2[PM2 cluster #2]
    P1 --> D[(日志 / 静态资源)]
    P2 --> D
```

关键配置：

```nginx title="blog.conf" {5,9}
server {
    listen 443 ssl http2;
    server_name blog.example.com;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location /_next/static/ {
        alias /var/www/blog/current/.next/static/;
        expires max;
        add_header Cache-Control "public, immutable";
    }
}
```

:::warning
升级配置前先 `nginx -t` 校验语法，再 `systemctl reload`；
reload 是平滑的，restart 不是。
:::

内存与连接的量化关系可以用一个粗略模型估算——假设单连接平均占用内存服从

$$M_{total} = n \cdot c \cdot \bar{m}$$

其中 $n$ 为集群实例数、$c$ 为并发连接、$\bar{m}$ 为单连接平均内存，$M_{total}$ 不应超过实例内存预算的 70%。[^1]

[^1]: 这是容量规划的粗估模型，实际压测才是金标准：用 `autocannon -c 100 -d 30` 打一轮再下结论。

---

## 上线检查清单

- [x] `pm2 list` 状态全部 online，重启次数为 0
- [x] `pm2 startup` 已执行，服务器重启后自动拉起
- [x] Nginx `-t` 通过且已 reload
- [ ] HTTPS 评级达标（目标 A+）
- [ ] 日志切割与磁盘告警就位

:::caution
不要在负载均衡后继续依赖客户端 IP 做限流——记得配置 `X-Forwarded-For` 透传，
否则所有请求的来源都会变成 127.0.0.1。
:::
