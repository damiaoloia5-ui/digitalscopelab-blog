#!/usr/bin/env node
/**
 * 开发环境重建标记（本地 .env 的 BLOG_REBUILD_COMMAND 指向本脚本）：
 * 受保护重建端点经 execFile 无 shell 调用——写入标记文件即可证明链路打通。
 */
import { writeFile, mkdir } from "node:fs/promises";
import path from "node:path";

const marker = path.resolve(import.meta.dirname, "../../../.blog-rebuild-marker.txt");
await mkdir(path.dirname(marker), { recursive: true });
await writeFile(marker, `rebuilt ${new Date().toISOString()}\n`);
console.log(`[rebuild-marker] ${marker}`);
