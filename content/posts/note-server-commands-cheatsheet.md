---
title: 服务器常用命令速查
slug: note-server-commands-cheatsheet
kind: note
description: 部署与排障时最常用的命令，持续补充。
date: 2026-09-04
updatedDate: 2026-09-05
category: Server
tags: [linux, cheatsheet]
pinned: true
---

## 进程与端口

```bash
sudo lsof -i :3000          # 谁占着端口
ps aux | grep node          # 进程快照
systemctl status nginx      # 服务状态
journalctl -u nginx -n 100  # 最近 100 行日志
```

## 磁盘与内存

```bash
df -h                       # 磁盘
du -sh /var/log/*           # 目录体积
free -h                     # 内存
htop                        # 交互式监控
```

## 网络

```bash
sudo ss -tlnp               # 监听端口
curl -I https://blog.example.com
traceroute 1.1.1.1
```

:::tip
把这条笔记加入书签，比背命令靠谱——重点是知道**哪类问题用哪组命令**。
:::
