import { NextResponse } from "next/server";

// 存活探针（ROUTES.md §2 / DEPLOYMENT.md）：deploy.sh 发布回滚、PM2 与
// UptimeRobot 均依赖此端点返回 200。只做进程存活判断，不做内容加载等重检查。
export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(
    {
      status: "ok",
      uptime: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
