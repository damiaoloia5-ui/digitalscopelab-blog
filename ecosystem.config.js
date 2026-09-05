// PM2 生产配置（DEPLOYMENT.md §4）
// 用法：pm2 start ecosystem.config.js --env production
module.exports = {
  apps: [
    {
      name: "blog",
      script: "node_modules/next/dist/bin/next",
      args: "start -p 3000",
      cwd: "/var/www/blog/current",
      instances: 2,
      exec_mode: "cluster",
      max_memory_restart: "512M",
      env: {
        NODE_ENV: "production",
      },
      out_file: "~/.pm2/logs/blog-out.log",
      error_file: "~/.pm2/logs/blog-error.log",
      merge_logs: true,
      time: true,
    },
  ],
};
