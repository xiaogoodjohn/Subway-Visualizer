# 中国地铁配线与施工进度可视化 (v2.1)

一个以 **45° 轨道配线示意图**为核心，适配桌面、平板和手机的地铁施工进度可视化与协作维护平台。示意图用于表达股道连接和相对位置，不是工程竣工图。

- **技术栈**：TypeScript Monorepo · Vue 3 + Vite + Tailwind CSS v4 + Pinia + `d3-zoom` · Fastify + Drizzle ORM + SQLite (`better-sqlite3`) · Zod · Vitest
- **视觉体系**：Microsoft Fluent Design（支持 **浅色 / 深色 / 高对比度** 三主题一键切换）
- **跨端能力**：配线 Schema、状态字典、自适应 45° 几何引擎与点击碰撞算法全部收敛在零 DOM 依赖的 `@subway/shared`，天然兼容未来微信小程序 `<canvas type="2d">` 接入

---

## 目录结构

```text
subway/
├── packages/
│   └── shared/                 # @subway/shared：零 DOM / 零 Node 共享内核
│       └── src/
│           ├── statuses.ts     # 唯一施工状态注册表（颜色/高对比色/线型/进度权重）
│           ├── schema.ts       # Zod 运行时校验与 TS 类型（线路/配线/提交/DTO）
│           └── layout-engine/  # 自适应布局、45° 配线几何编译器、Hit-Test、统计
├── apps/
│   ├── api/                    # @subway/api：Fastify + Drizzle + SQLite 后端
│   │   ├── data/subway.db      # SQLite 单文件数据库（gitignored）
│   │   ├── uploads/            # 上传的城市 Logo / 底图 / 投稿凭证图
│   │   └── src/
│   │       ├── db/             # schema.ts / index.ts / seed-data.ts / seed.ts
│   │       ├── routes/         # public.ts / submissions.ts / admin.ts
│   │       └── utils/auth.ts   # scrypt 密码哈希 + HMAC HttpOnly Cookie 会话
│   └── web/                    # @subway/web：Vue 3 前端应用
│       ├── public/             # 静态城市 Logo 与线路底图
│       └── src/
│           ├── styles/         # fluent.css（三套主题 Design Tokens）
│           ├── components/
│           │   ├── canvas/     # TrackCanvas.vue（声明式 SVG 渲染 + d3-zoom）
│           │   ├── panels/     # LegendPanel.vue（统一图例与状态筛选）
│           │   └── admin/      # 城市线路管理 / 可视化配线编辑器 / 投稿审核队列
│           └── views/          # LandingPage / MapViewPage / SubmitProgressPage / AdminPage
├── legacy/                     # v1.0 旧版源码只读备份（重构对照用）
├── ARCHITECTURE.md             # 详细架构设计、配线引擎原理与加线/维护指南（建议新上下文先读）
└── DEPLOY.md                   # 服务器单进程生产部署指南
```

---

## 快速开始

```bash
# 1. 安装全部工作区依赖
npm install

# 2. 编译共享内核
npm run build -w @subway/shared

# 3. 启动 API (3001) 和 Vite (3000)；空库启动时会自动导入内置数据
npm run dev
```

### 常用脚本

| 命令 | 说明 |
| :--- | :--- |
| `npm run dev` | 并发启动 `@subway/api`（3001）与 `@subway/web`（3000，已配置 `/api` 与 `/uploads` 代理） |
| `npm run seed` | 构建并强制重新导入内置数据。会覆盖数据库中同名线路的配线数据，仅对可重建的数据库使用 |
| `npm test` | 运行 Vitest 全量测试（共享配线几何单测 + Fastify 接口集成测试） |
| `npm run build` | 按依赖顺序编译 `@subway/shared` → `@subway/api` → `@subway/web` |
| `npm start` | 启动生产模式单进程服务（Fastify 同时托管 `/api`、`/uploads` 与 `apps/web/dist`） |

---

## 核心页面入口

- **首页**：`http://localhost:3000/`（系统概览、近期更新线路与最新工程动态）
- **配线与施工进度主图**：`http://localhost:3000/map/tianjin/line1`
  - 天津 1 号线（配线基准）：`/map/tianjin/line1`
  - 天津 Z4 线（区分已开通北段与未开通区段）：`/map/tianjin/lineZ4`
  - 北京 1 号线（含八通线及 9 站支线 + 高井灯泡线国铁联络线）：`/map/beijing/line1`
  - 北京 2 号线（环线衔接箭头 + 跨线联络线）：`/map/beijing/line2`
  - 北京 22 号线平谷线（在建，越行站 + 叠落站台 + 两处车辆基地）：`/map/beijing/line22`
  - 北京 28 号线 CBD 线（在建，仅站序与进度）：`/map/beijing/line28`
  - 北京 M101 线一期（在建，仅站序与进度）：`/map/beijing/lineM101`
  - 全特性演示线：`/map/demo/demo-line`
- **用户进度提交与公示**：`http://localhost:3000/submit`（免登录提交更新建议与截图凭证）
- **后台维护与配线编辑器**：`http://localhost:3000/admin`（本地默认测试账号 `admin` / `admin123`）

---

## 接手资料

- **新会话先读**：[AGENTS.md](./AGENTS.md)
- **布局、数据库与维护流程**：[ARCHITECTURE.md](./ARCHITECTURE.md)
- **天津 13 条线路复核记录和待核项**：[TIANJIN-TRACK-AUDIT.md](./TIANJIN-TRACK-AUDIT.md)
- **北京 2 号线配线与沿革复核**：[BEIJING-LINE2-TRACK-AUDIT.md](./BEIJING-LINE2-TRACK-AUDIT.md)
- **北京在建线路导入复核与待核项**：[BEIJING-UNDER-CONSTRUCTION-AUDIT.md](./BEIJING-UNDER-CONSTRUCTION-AUDIT.md)
- **服务器生产部署指南**：[DEPLOY.md](./DEPLOY.md)
