import { ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Callout } from "@/components/article/callout";
import { CodeBlock } from "@/components/article/code-block";
import { TocCollapsible, TocList } from "@/components/article/toc";
import { siteConfig } from "@/lib/config";
import {
  sampleArticleSections,
  samplePosts,
} from "@/lib/sample-content";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return samplePosts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = samplePosts.find((p) => p.slug === slug);
  if (!post) return {};
  return {
    title: post.title,
    description: post.description,
    alternates: { canonical: `/articles/${post.slug}` },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.description,
      publishedTime: post.date,
      modifiedTime: post.updatedDate,
      authors: [siteConfig.author.name],
      tags: post.tags.map((tag) => tag.name),
    },
  };
}

export default async function ArticleDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const post = samplePosts.find((p) => p.slug === slug);
  if (!post) notFound();

  const index = samplePosts.findIndex((p) => p.slug === post.slug);
  const prev = samplePosts[index - 1];
  const next = samplePosts[index + 1];
  const related = samplePosts
    .filter(
      (p) =>
        p.slug !== post.slug &&
        (p.category.slug === post.category.slug ||
          p.tags.some((t) => post.tags.some((pt) => pt.slug === t.slug)))
    )
    .slice(0, 2);

  return (
    <div className="container-page grid gap-12 py-10 xl:grid-cols-[minmax(0,1fr)_var(--width-toc)] md:py-14">
      <article className="min-w-0 xl:col-start-1 xl:row-start-1 xl:justify-self-end xl:w-[var(--width-prose)]">
        <nav aria-label="面包屑" className="meta-mono">
          <Link href="/" className="hover:text-foreground">Home</Link>
          <span aria-hidden> › </span>
          <Link href="/articles" className="hover:text-foreground">Articles</Link>
          <span aria-hidden> › </span>
          <span className="!text-foreground/70">{post.category.name}</span>
        </nav>

        <h1 className="mt-4 text-3xl leading-tight font-bold tracking-tight text-balance">
          {post.title}
        </h1>
        <p className="mt-3 text-lg leading-relaxed text-text-secondary">
          {post.description}
        </p>

        <div className="meta-mono mt-4 flex flex-wrap items-center gap-x-2 gap-y-1">
          <span>{siteConfig.author.name}</span>
          <span aria-hidden>·</span>
          <time dateTime={post.date}>{post.date} 发布</time>
          {post.updatedDate && (
            <>
              <span aria-hidden>·</span>
              <time dateTime={post.updatedDate}>{post.updatedDate} 更新</time>
            </>
          )}
          <span aria-hidden>·</span>
          <span>{post.readingMinutes} min</span>
        </div>

        <p className="meta-mono mt-3 flex flex-wrap gap-2">
          {post.tags.map((tag) => (
            <span
              key={tag.slug}
              className="rounded-full border px-2.5 py-1 !text-foreground/75"
            >
              {tag.name}
            </span>
          ))}
        </p>

        <div className="mt-6">
          <TocCollapsible items={sampleArticleSections} />
        </div>

        <hr className="not-prose my-8 border-t" />

        {/*
          骨架正文：演示阅读内核的排版规格（prose-article）。
          Phase 2 渲染管线（remark/rehype/Shiki）上线后替换为真实内容渲染。
        */}
        <div className="prose-article">
          <p>
            服务器跑起来之后，最重要的问题就从「能不能访问」变成了「挂了怎么办」。
            这一篇记录 Node.js 进程守护与反向代理的完整配置——目标是：
            重启机器之后，一切自动恢复。
          </p>
          <p>
            先说结论：不要用 <code>node app.js</code> 直接对外。
            用 PM2 守护进程、Nginx 反代 80/443、<code>pm2 startup</code> 接管开机自启。
          </p>

          <h2 id="runtime">运行时选择</h2>
          <p>
            Node.js 选择 LTS 版本（≥20），通过 NodeSource 源安装，
            避免 Ubuntu 仓库里的古老版本：
          </p>
          <CodeBlock lang="bash" code={`curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt-get install -y nodejs
node -v # v22.x`} />

          <h2 id="pm2-guard">进程守护</h2>
          <p>
            PM2 的核心价值是：崩溃自动重启、集群模式利用多核、日志管理。
            最小可用的启动命令：
          </p>
          <CodeBlock
            lang="bash"
            filename="deploy.sh"
            highlightLines={[2]}
            code={`pm2 start dist/server.js --name blog
pm2 save                    # 保存进程列表
pm2 startup systemd         # 生成开机自启脚本`}
          />
          <blockquote>
            <p>
              把「重启后自动恢复」写进部署验收清单——它是最容易被忽略、
              又最容易在半夜出问题的一环。
            </p>
          </blockquote>

          <h3 id="pm2-config">配置文件</h3>
          <p>
            项目内维护 <code>ecosystem.config.js</code>，比命令行参数更可追溯：
          </p>
          <CodeBlock
            lang="js"
            filename="ecosystem.config.js"
            highlightLines={[4, 6]}
            code={`module.exports = {
  apps: [{
    name: "blog",
    script: "dist/server.js",
    instances: 2,
    exec_mode: "cluster",
    max_memory_restart: "512M",
  }],
}`}
          />
          <Callout variant="tip">
            <code>pm2 logs blog --lines 100</code> 可以快速回看最近日志；
            配合 logrotate 每周切割，避免磁盘被日志吃满。
          </Callout>

          <h2 id="nginx-proxy">Nginx 反向代理</h2>
          <p>
            Nginx 负责 TLS、压缩与静态资源，Node 只处理动态请求。
            常见参数对照：
          </p>
          <table>
            <thead>
              <tr>
                <th>场景</th>
                <th>Nginx 配置</th>
                <th>说明</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>代理</td>
                <td><code>proxy_pass http://127.0.0.1:3000</code></td>
                <td>仅本机回环</td>
              </tr>
              <tr>
                <td>头信息</td>
                <td><code>proxy_set_header Host $host</code></td>
                <td>保留原始域名</td>
              </tr>
              <tr>
                <td>静态资源</td>
                <td><code>expires max, immutable</code></td>
                <td>带哈希的产物</td>
              </tr>
            </tbody>
          </table>
          <Callout variant="warning">
            升级配置前先 <code>nginx -t</code> 校验语法，再 <code>systemctl reload</code>；
            reload 是平滑的，restart 不是。
          </Callout>

          <hr />

          <h2 id="checklist">上线检查清单</h2>
          <ol>
            <li>
              <code>pm2 list</code> 状态全部 online，重启次数为 0
            </li>
            <li><code>pm2 startup</code> 已执行，服务器重启后自动拉起</li>
            <li>Nginx <code>-t</code> 通过且已 reload</li>
            <li>HTTPS 评级达标（目标 A+）</li>
            <li>日志切割与磁盘告警就位</li>
          </ol>
        </div>

        <hr className="not-prose my-10 border-t" />

        {/* 文末导航 */}
        <nav aria-label="文章导航" className="not-prose">
          <div className="grid gap-3 sm:grid-cols-2">
            {prev ? (
              <Link
                href={`/articles/${prev.slug}`}
                className="group rounded-lg border p-4 transition-colors hover:border-border-strong"
              >
                <p className="meta-mono flex items-center gap-1.5">
                  <ArrowLeft className="size-3" /> 上一篇
                </p>
                <p className="mt-1.5 text-sm font-medium">{prev.title}</p>
              </Link>
            ) : (
              <span />
            )}
            {next && (
              <Link
                href={`/articles/${next.slug}`}
                className="group rounded-lg border p-4 text-right transition-colors hover:border-border-strong"
              >
                <p className="meta-mono flex items-center justify-end gap-1.5">
                  下一篇 <ArrowRight className="size-3" />
                </p>
                <p className="mt-1.5 text-sm font-medium">{next.title}</p>
              </Link>
            )}
          </div>

          {related.length > 0 && (
            <div className="mt-8">
              <p className="meta-mono uppercase">Related</p>
              <ul className="mt-3 divide-y">
                {related.map((p) => (
                  <li key={p.slug}>
                    <Link
                      href={`/articles/${p.slug}`}
                      className="-mx-2 flex items-baseline justify-between gap-3 rounded-xs px-2 py-2.5 transition-colors hover:bg-accent-subtle"
                    >
                      <span className="text-sm font-medium">{p.title}</span>
                      <span className="meta-mono shrink-0">{p.readingMinutes} min</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <p className="meta-mono mt-8">
            最后更新于 <time dateTime={post.updatedDate ?? post.date}>{post.updatedDate ?? post.date}</time>
          </p>
        </nav>
      </article>

      {/* 桌面右侧 TOC（≥xl），sticky 滚动同步 Phase 2 接入 */}
      <aside className="hidden xl:col-start-2 xl:row-start-1 xl:block">
        <div className="sticky top-24 max-h-[calc(100vh-8rem)] overflow-y-auto">
          <TocList items={sampleArticleSections} />
        </div>
      </aside>
    </div>
  );
}
