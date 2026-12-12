# 部署指南（服务器单进程生产方案）

本项目为 TypeScript Monorepo，生产环境只需 **1 个 Node.js 进程 + 1 个 SQLite 文件**，无需额外配置 MySQL 或 Redis。构建后的 Fastify 服务会自动托管前端静态资源（`apps/web/dist`）与 `/api`、`/uploads` 接口。

## 1. 环境准备

- Node.js 20+（推荐 22 LTS）
- Linux / Windows 服务器均可

## 2. 环境变量配置

生产环境启动前请设置以下环境变量（建议用 `.env`、systemd 或 PM2 注入）：

```bash
PORT=3001
HOST=0.0.0.0
SESSION_SECRET=请替换为32位以上随机高强度密钥
ADMIN_USERNAME=admin
ADMIN_DEFAULT_PASSWORD=请替换为高强度管理员密码
# 可选：固定数据与上传目录到服务器持久盘，防止覆盖更新时丢失
SUBWAY_DATA_DIR=/var/data/subway/db
SUBWAY_UPLOADS_DIR=/var/data/subway/uploads
# 如果走 HTTPS 域名反代，建议开启：
COOKIE_SECURE=true
```

## 3. 安装、构建与初始化数据库

```bash
npm install
npm run build
npm run seed
```

## 4. 启动生产服务

```bash
npm start
```

建议使用 PM2 或 systemd 托管进程，例如 PM2：

```bash
pm2 start apps/api/dist/index.js --name subway-app
pm2 save
```

## 5. Nginx 反向代理与 HTTPS 示例（同时兼容未来微信小程序）

```nginx
server {
    listen 443 ssl http2;
    server_name subway.yourdomain.com;

    ssl_certificate     /etc/letsencrypt/live/subway.yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/subway.yourdomain.com/privkey.pem;

    client_max_body_size 10m;

    location / {
        proxy_pass http://127.0.0.1:3001;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

> 后续接入微信小程序时，只需将 `https://subway.yourdomain.com` 加入小程序后台 `request` 合法域名，即可直接复用全部 `/api` 接口与共享配线引擎（`@subway/shared`）。
