---
title: 从零搭建个人服务器（02）：Ubuntu 初始化
slug: server-from-scratch-02-ubuntu-init
kind: article
description: 新服务器到手后的 20 分钟：用户、SSH、防火墙、时区与基础安全项。
date: 2026-09-01
category: Server
tags: [ubuntu, linux]
series: server-from-scratch
seriesOrder: 2
---

VPS 开通后的第一件事不是装软件，而是把「默认状态」清理干净。以下是我的初始化清单，全程约 20 分钟。

## 创建部署用户

```bash
adduser deploy
usermod -aG sudo deploy
```

## SSH 加固

```bash title="sshd_config" {2,4}
PermitRootLogin no
PasswordAuthentication no
PubkeyAuthentication yes
Port 2222
```

:::caution
改端口前，先在新的终端窗口验证密钥登录可用，再关闭旧会话——
把自己锁在门外是新手最常见的翻车方式。
:::

## 防火墙与基础工具

```bash
sudo ufw allow 2222/tcp
sudo ufw allow 443/tcp
sudo ufw enable
sudo apt install -y git htop curl unattended-upgrades
```

> UFW 默认拒绝入站。允许 443 之外按需开放，80 只用于证书验证与跳转。
