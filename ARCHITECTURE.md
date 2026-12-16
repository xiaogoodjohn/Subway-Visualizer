# 项目架构与维护指南（ARCHITECTURE）

> 新会话先读 [AGENTS.md](./AGENTS.md)。天津线路的方向表、核对结果和未确认项见 [TIANJIN-TRACK-AUDIT.md](./TIANJIN-TRACK-AUDIT.md)。本页说明共享引擎、前端、数据库和维护流程。

---

## 一、v1.0 → v2.0 重构核心改动总览

### 1. 解决了旧版（`legacy/`）哪些痛点？
- **渲染失控与补丁山**：旧版 `legacy/src/components/line-visualization/RendererManager.js`（841 行）把 D3 命令式 DOM 操作、Tooltip HTML 拼接、状态颜色与硬编码（如写死天津 1 号线 `['liuyuan', 'shuangqiaohe']` 尽头轨）混在一起；且 `type: 'single'` 的渡线完全未渲染。
- **手算像素坐标导致无法扩展**：以前新增线路必须手动计算 `column` 跳号避让、`offset` 像素微调，甚至在车辆段里手写 SVG `path`（如 `'M 112,-3 L 148,33...'`）。
- **伪工程化与性能拖累**：旧版存在有 Bug 的 `ElementPool.js`、劫持全局 `console.time` 并常驻 `requestAnimationFrame` 的 `PerformanceMonitor.js`、UA 嗅探注样式的 `GlassEffectController.vue`、全局 `feTurbulence` 噪点滤镜与 `* { transition }`。
- **假数据与图例脱节**：旧版 `Sidebar.vue` 用字符串哈希生成假施工日期；`LegendWindow.vue` 的颜色体系和主图实际渲染完全对不上。

### 2. v2.0 做对了什么？
1. **TypeScript Monorepo + 零 DOM 共享引擎**：把 Schema 校验、状态配置与配线几何编译彻底抽离到 `@subway/shared`，既驱动前端声明式 SVG，又为未来微信小程序 `<canvas type="2d">` 留好零成本复用通路。
2. **前后端分离 + 社区协作闭环**：Fastify + Drizzle ORM + SQLite 持久化线路数据、版本快照（`line_revisions`）、真实里程碑（`milestones`）与网友投稿审核流（`progress_submissions`）。
3. **所见即所得可视化维护后台 `/admin`**：支持城市/线路 CRUD、配线积木搭建、**进度画笔批量染色**、JSON 导入导出与版本一键回滚。
4. **多端自适应与三套 Fluent 主题**：支持电脑端侧边抽屉、平板触控、手机端 Bottom Sheet 与 20px 轨道隐形触控热区，并提供 **浅色 / 深色 / 高对比度** 三主题及底图磨砂可读性遮罩。
5. **全线配线基准验证**：
   - 以 **天津 1 号线（`tianjin/line1`）** 为配线回归基准，覆盖刘园两条出入场线、新华路历史站位、双桥河车辆段双线接轨等场景；
   - 以 **北京 1 号线（`beijing/line1`，47 站含八通线与 9 站支线）** 和 **全特性演示线（`demo/demo-line`）** 完成全谱系配线压力测试与 Chrome DevTools 无重叠实测验证。

---

## 二、系统架构与模块职责

```text
┌─────────────────────────────────────────────────────────────────────────┐
│                    packages/shared (@subway/shared)                     │
│  • statuses.ts: 唯一状态字典 (Light/Dark/High-Contrast 配色 + 线型 + 权重) │
│  • schema.ts:   Zod Schema & TS Types (LineData, Facility, Depot, DTOs) │
│  • layout-engine/: compiler.ts (LineData -> CompiledLineIR), hitTest.ts │
│  ⚠ 严格零 DOM (window/document) & 零 Node (fs) 依赖，供 Web/API/小程序共用 │
└───────────────┬─────────────────────────────────────────┬───────────────┘
                │                                         │
                ▼                                         ▼
┌───────────────────────────────┐         ┌───────────────────────────────┐
│      apps/api (@subway/api)   │         │      apps/web (@subway/web)   │
│  • Fastify 5 + Drizzle +      │◄─/api──►│  • Vue 3 + Vite + Tailwind v4 │
│    better-sqlite3 (WAL)       │  Proxy  │  • Pinia + Vue Router         │
│  • 公开查询 / 投稿上传 / 鉴权  │         │  • TrackCanvas.vue (SVG +     │
│  • 事务性采纳投稿自动合并快照   │         │    d3-zoom 缩放平移)           │
│  • 生产模式同步托管 web/dist   │         │  • 首页 / 主图 / 投稿 / 后台   │
└───────────────────────────────┘         └───────────────────────────────┘
```

---

## 三、核心 45° 配线几何引擎原理（`packages/shared`）

配线渲染采用**「业务拓扑声明 → 编译期中间表示（IR）→ 声明式视图渲染」**两层编译式架构：

### 1. 数据流水线
`LineData`（Zod 校验） → `compileLineLayout(data)`（[compiler.ts](./packages/shared/src/layout-engine/compiler.ts)） → `CompiledLineIR`（[types.ts](./packages/shared/src/layout-engine/types.ts)） → [TrackCanvas.vue](./apps/web/src/components/canvas/TrackCanvas.vue)。

`CompiledLineIR` 只包含 **7 类平台无关基础图元 + 边界框**：
1. `tracks`（正线、配线、车辆段引出线、自定义跨线）
2. `bridges`（立交上跨断口遮罩）
3. `turnouts`（复式交分、道岔交汇点标记）
4. `bufferStops`（尽头车挡 `┤`）
5. `stations`（车站圆点 / 区间风井方块 / 站台形态内标）
6. `depots`（车辆段 / 停车场矩形框）
7. `portals` & `labels`（环线接驳箭头、跨线联络箭头、分级 LOD 标注）

> 其他渲染端可消费同一个 `CompiledLineIR`，并用共享的 `hitTestIR(x, y, ir)`（[hitTest.ts](./packages/shared/src/layout-engine/hitTest.ts)）复用命中测试。

### 2. 自适应站距与分叉避让算法
- **水平间距自适应**：`estimateFacilityFootprint()` 会扫描每个站 `west` 和 `east` 挂载的所有配线及车辆段所需宽度，相邻两站间距取 `Math.max(BASE_SPACING, prevEast + currWest + SAFE_GAP)`（`BASE_SPACING = 112`、`SAFE_GAP = 34`）。彻底告别手调 `column` 跳号。
- **支线布局与站名避让**：`yLevel !== 0` 的支线站根据接轨区间自动对齐主线接轨站并以 45° 折线汇入；凡向下引出支线的枢纽站（如 `八角游乐园`、`支线分叉站`），引擎自动将该站主标签移至圆圈上方（`y - 24`），防止支线轨道横穿站名。
- **环线展开处理**：`topology: 'loop'` 会过滤末站回连首站的横跨长直线，改在首末站外侧生成 `loop-wrap` 箭头指示器（如北京 2 号线）。

### 3. 全谱系配线原语清单（[schema.ts](./packages/shared/src/schema.ts)）

`directions.up` / `directions.down` 表示行车目的端，不是图面上下。`directions.upRail` 明确经过核对的上行正线在图面上股还是下股；同侧配线的 `west` / `east` 仍表示图面左 / 右。核对依据为[交通运输部《城市轨道交通行车组织管理办法》第五条](https://xxgk.mot.gov.cn/xzgfxwj/202504/t20250414_4166929.html)和 `.cankao/` 中的天津线路方向表、配线图。天津 1 号线图面从左向右为上行（图下股，往双桥河），从右向左为下行（图上股，往刘园）。

`upRail` 未设置时沿用上行画在图上股的旧默认；这是渲染兼容，不是对未核对线路的事实认定。配线 `order` 表示同侧由近及远；`ySide`、渡线斜向和侧线 `fromTrack` 都基于图面，不随上下行定义翻转。

| 类别 | `kind` / 字段 | 支持子类型与效果 |
| :--- | :--- | :--- |
| **渡线** | `crossover` | `up-down` (`\`)、`down-up` (`/`)、`double` / `scissors` (`X`)、`double-slip`（复式交分道岔含交分节点）；支持同侧按 `order` 自动串联（如八字单渡线组） |
| **中间停车/折返线** | `center-track` | `single-stub`、`through`、`double-stub`、`double-stub-return`、`triple-stub`；双股回接可加 `hasReturnScissors`（远端交叉渡线）和 `outerTracks`（两条外侧停车线），如尖山路 |
| **侧线/引出/安全线** | `siding` | `fromTrack`（`up`/`down`）表示图面上股/下股，`direction`（`out-up`/`out-down`）表示向图上/图下引出；支持存车线、安全线、跨线联络线、废弃线 |
| **尾轨与贯通** | `tail-track` | 正线延伸与可选车挡；默认延过同侧配线，`extendPastFacilities: false` 保留短轨；`targetLineName` 在股道末端画贯通箭头，可表示京华东道两股正线直连津静线，不额外生成岔线 |
| **快慢车越行线** | `passing-loop` | 支持 `both` / `up-only` / `down-only` 站外并行越行股道 |
| **环形灯泡线** | `balloon-loop` | 与车站上下行正线无缝相切闭合；支持可选 `throughTrack` 从车站经灯泡圈中心穿出直连外部联络线（如北京 1 号线高井站黑石头/491 国铁联络线） |
| **车辆段/停车场** | `depots` | `straddleStation` 让八字线分接站台两侧（曹庄）；`straddleCrossoverId` 让双线分列同一渡线两端（刘园）；`tapCrossoverIds` 让双线分别在指定的两副单渡线端点接入（小淀）；`facility-end` 从中央股道末端接出并取消端口车挡 |
| **特殊配线** | `customTracks` | 以 `(stationId, dx, trackSlot)` 逻辑槽位声明折线；`hasBridgeGap: true` 用于自定义跨线断口 |

> **所有配线与车辆段均支持独立 `status`**；未指定 `facility.status` 时自动继承所在车站状态。

`facility-end` 的 `nonConnectingCrossing` 用于出入段线与正线交越但**没有道岔接轨**的场景。编译器只在实际相交时生成 `IRTrack.drawParts`；`points` 仍是完整的交互轨迹。主图与 SVG／PNG 导出共用 [trackSvg.ts](./apps/web/src/utils/trackSvg.ts)，避免导出时丢失断口。

同一车场的引线若来自不同股道或咽喉，可在 `station` 锚点中通过 `customLeadTrackIds` 引用 1–3 条 `customTracks`，替代模板引线。各轨末点须使用同一车站和 `trackSlot`、不同 `dx`，接到由 `ySide` 决定的同一车场框边。引线上 `hasBridgeGap: true` 只切开穿越水平正线的中间位置，保留用于表示接轨的端点。

`passing-loop.position: 'inner'` 用于附加股道在两股正线之间的车站；双岛四线的两座站台随股道内移。`island-2side-3` 车站的 `sidePlatformsInactive` 仅影响两座侧站台，不改变正线和出入场线状态。

### 4. 唯一状态字典（[statuses.ts](./packages/shared/src/statuses.ts)）
- 统一管理规范状态及历史别名（如 `已开通` → `运营中`）。`建设中` 是独立状态，用于已开工但具体阶段未核实的情况。
- 每个状态有 **Light / Dark / High-Contrast** 三套颜色、实/虚线规则和权重。`computeLineStats` 产出的是按状态估算的数值，不是官方施工百分比。
- 图例面板（[LegendPanel.vue](./apps/web/src/components/panels/LegendPanel.vue)）直接读取 `LEGEND_STATUS_GROUPS`。

---

## 四、数据库表结构与 API 接口（`apps/api`）

### 1. SQLite 表（[db/schema.ts](./apps/api/src/db/schema.ts)）
1. `cities`：城市代码、名称、Logo URL、排序
2. `lines`：所属城市、线路代码、名称、主题色、拓扑类型、底图 URL、`current_data_json`、`status_summary_json`、发布状态、更新时间
3. `line_revisions`：每次后台保存或采纳投稿自动递增 `version` 保存完整 JSON 快照，支持随时回滚
4. `milestones`：进度记录（日期、关联目标 `target_type`/`target_id`、来源链接）；内置记录用 `is_seed` 标识
5. `progress_submissions`：网友进度投稿（含 `before_status`、`proposed_status`、`proposed_progress`、凭证图、`review_status`）
6. `admins`：管理员账号表（`scrypt` 盐值哈希密码）
7. `seed_baselines`：记录每条内置线路上次同步的种子基线（`seed_hash` + `seed_data_json`），支撑代码与网页修改的三路自动合并

### 2. 接口一览
- **公开接口（[routes/public.ts](./apps/api/src/routes/public.ts)）**
  - `GET /api/health`
  - `GET /api/overview`（首页统计、近期线路、近期动态）
  - `GET /api/cities`（城市及已发布线路清单）
  - `GET /api/lines/:city/:line`（线路详情 + `LineData` + 真实 `milestones`）
- **投稿与上传（[routes/submissions.ts](./apps/api/src/routes/submissions.ts)）**
  - `POST /api/uploads/image`（Base64 图片上传，≤ 5MB，保存至 `apps/api/uploads/`）
  - `POST /api/submissions`（带 IP 限流与自动提取当前状态）
  - `GET /api/submissions/public`（近期投稿公开进度追踪）
- **后台管理（[routes/admin.ts](./apps/api/src/routes/admin.ts)）**
  - `POST /api/admin/login` / `POST /api/admin/logout` / `GET /api/admin/me`
  - 城市 CRUD：`GET/POST /api/admin/cities`、`PUT/DELETE /api/admin/cities/:code`
  - 线路 CRUD：`GET/POST /api/admin/lines`、`PUT/DELETE /api/admin/lines/:city/:line`
  - 配线保存与版本回滚：`PUT /api/admin/lines/:city/:line/data`、`GET .../revisions`、`POST .../rollback/:version`
  - 里程碑管理：`POST /api/admin/lines/:city/:line/milestones`、`DELETE /api/admin/milestones/:id`
  - 投稿审核：`GET /api/admin/submissions`、`POST /api/admin/submissions/:id/approve`（事务内自动改写线路 JSON、写快照、生成里程碑）、`POST .../reject`

### 3. 内置数据同步与数据库安全

- 空库启动时自动导入种子并写入 `seed_baselines`。已有城市时，[启动逻辑](./apps/api/src/app.ts)调用 [updateSeedReferences](./apps/api/src/db/seed.ts)：按 `is_seed` 同步内置里程碑（保留人工录入和采纳投稿），并基于 `seed_baselines`（或历史种子快照）与 [mergeLineData](./apps/api/src/db/merge.ts) 执行**字段级与节点级三路合并**——未改动部位应用代码种子更新，网页后台修改/审核采纳的站点、区间、配线、车辆段改动自动保留（同一字段冲突时优先保留网页端手工修改并记录在修订说明中，同时生成可回滚快照）。
- `npm run db:diff`（[diff-cli.ts](./apps/api/src/db/diff-cli.ts)）以**只读模式**对比本地 SQLite 与内置种子，输出网页端新增/修改的字段、自定义线路及人工里程碑（支持 `npm run db:diff -- tianjin/lineB1` 与 `--json`），方便将网页上的手工改动回写至代码种子。
- `npm run seed` 是**显式重灌**：会覆盖同 `cityCode + code` 线路的当前配线并重置其 `seed_baselines`，和启动同步不是一回事。对已有人工调整的数据库不要执行。需要验证首次导入或迁移时，另设 `SUBWAY_DATA_DIR` 指向可丢弃的目录。
- 内置里程碑用具体词条的 `sourceUrl`，每条简写一个已核实的日期和事件。来源是百度百科或维基百科；参考配线图不作为施工进度来源。人工投稿和后台维护仍各走原有流程。

---

## 五、以后加城市、加线路、更新进度的三种操作方式

### 方式 A：在后台 `/admin` 可视化操作（日常维护推荐，无需写代码）
1. 登录 `http://localhost:3000/admin`（本地默认账号 `admin` / `admin123`）。
2. 在 **「城市与线路管理」** 中新增城市（可上传 Logo）与线路（选拓扑 `linear`/`branch`/`loop`、主题色，可上传线路底图）。
3. 点击线路卡片上的 **「打开配线编辑器 →」** 进入所见即所得画布：
   - **车站**：点「+ 追加车站」会自动从上一站生成双线上下行区间；可调整顺序、设置风井或双岛四线等站型；支线站把 `yLevel` 设为 `1`（或 `-1`）即可自动分叉。
   - **配线 & 车辆段**：选中某站及 `西侧/东侧`，一键添加渡线、各种停车折返线、存车/安全/联络/废弃侧线、越行线或灯泡线；也可添加车辆段接轨。
   - **快速刷施工进度**：切换到顶部 **「🖌️ 进度画笔」**，选定状态后直接点击画布上的车站、区间、渡线或车辆段即可批量染色。
4. 填写版本说明后点击 **「保存并发布」**（每次保存自动留存历史快照，改错了可点 **「版本回滚」** 恢复），并在「里程碑」页签补充真实工程节点。

### 方式 B：社区协作投稿 `/submit` + 后台一键采纳
1. 任何访客在 `http://localhost:3000/submit`（或从主图点击某个站/区间/配线后的「提交该处施工进度更新 →」自动带入目标）提交新状态、说明与截图凭证。
2. 管理员在 `/admin` 的 **「投稿审核队列」** 查看新旧状态对比，点击 **「一键采纳并自动更新线路」**，系统会在一个数据库事务内完成线路状态更新、版本快照归档与里程碑生成。

### 方式 C：通过 JSON 导入或代码种子批量录入
- **JSON 导入**：在 `/admin` 编辑器点击「JSON 导入/导出」，粘贴符合 `LineDataSchema` 的 JSON，Zod 校验通过后直接预览保存。
- **内置种子库（[seed-data.ts](./apps/api/src/db/seed-data.ts)）**：
  1. 在 `SEED_CITIES` 中添加城市定义（Logo 放至 `apps/web/public/`）；
  2. 参考 `tianjinLine1Data`、`beijingLine1Data` 或 `demoLineData` 编写线路对象并加入 `SEED_LINES`；
  3. 已有线路的内置记录直接改各线路的 `milestones`，不必为了刷新记录修改同步逻辑或重灌；
  4. 如需导入新城市或线路，用隔离数据库验证种子；正式录入可走后台，避免显式重灌覆盖其他线路配线。

---

## 六、给未来新建上下文的开发约定（Guardrails）

1. **严禁污染 `@subway/shared`**：不要在 `packages/shared/src/` 中引入 `window`、`document`、`fs`、`path` 或第三方仅浏览器/仅 Node 库。
2. **修改 `packages/shared` 后必须先构建**：`@subway/api` 通过导出路径消费 `packages/shared/dist/index.js`，改动 `shared` 后请运行 `npm run build -w @subway/shared`（或 `npm run build`）再跑 API / Seed。
3. **修改布局引擎后必须跑单测并实测基准线**：
   - 执行 `npm test`；几何回归测试覆盖天津 13 条线路的上下行和图面槽位，以及重点渡线、车场接轨、交越断口和贯通关系。
   - 用 Chrome DevTools 检查修改后的线路，重点看股道端点、斜向、标签和非连接断口；共享引擎改动时，也抽查北京和演示线以确认旧模型仍能绘制。
4. **不要把测试或本地数据库提交到 Git**：[.gitignore](./.gitignore) 已排除 `node_modules/`、`dist/`、`apps/api/data/*.db*`、`apps/api/uploads/*` 与 `.env`。
