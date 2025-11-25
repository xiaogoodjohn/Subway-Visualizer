# LineVisualization 组件架构设计方案

## 目标
将 `LineVisualization.vue` 组件缩减到100行以内，并将渲染逻辑完全委托给子组件。

## 当前问题分析
当前的 `LineVisualization.vue` 文件有769行，包含了所有渲染逻辑，导致文件过大，难以维护。

## 新架构设计

### 1. 核心思想
- 将渲染逻辑完全委托给专门的子组件
- 主组件只负责布局计算、数据分发和协调子组件
- 每个子组件负责特定类型的元素渲染

### 2. 组件结构
```
LineVisualization.vue (主组件)
├── layout.js (布局计算逻辑)
├── TunnelRenderer.vue (隧道/轨道渲染)
├── StationRenderer.vue (车站渲染)
├── CrossoverRenderer.vue (渡线渲染)
├── CenterTrackRenderer.vue (中心轨道渲染)
├── SidingRenderer.vue (侧线渲染)
├── DepotRenderer.vue (车辆段渲染)
├── LoopIndicatorRenderer.vue (环线指示器渲染)
└── TailTrackRenderer.vue (尾轨渲染)
```

### 3. 数据流设计
```
graph TD
    A[LineVisualization.vue] --> B[layout.js]
    B --> C[TunnelRenderer.vue]
    B --> D[StationRenderer.vue]
    B --> E[CrossoverRenderer.vue]
    B --> F[CenterTrackRenderer.vue]
    B --> G[SidingRenderer.vue]
    B --> H[DepotRenderer.vue]
    B --> I[LoopIndicatorRenderer.vue]
    B --> J[TailTrackRenderer.vue]
```

### 4. 主组件简化方案
主组件 `LineVisualization.vue` 将只包含：
- 布局计算
- SVG 容器和缩放控制
- 子组件的协调和数据传递
- 共享状态管理

### 5. 子组件重构
每个子组件将：
- 接收必要的 props（数据、位置信息、配置等）
- 使用 D3.js 处理自己的渲染逻辑
- 管理自己的交互和事件处理

### 6. 布局计算逻辑
创建独立的 `layout.js` 文件，包含：
- 站点位置计算
- 轨道 Y 轴偏移计算
- SVG 尺寸和缩放计算

### 7. 实施步骤
1. 创建 `layout.js` 工具文件
2. 重构各个子组件以接收正确的 props
3. 简化主组件 `LineVisualization.vue`
4. 测试所有功能确保正常运行

## 预期效果
- 主组件文件行数减少到100行以内
- 各个渲染逻辑分离到专门的子组件中
- 更好的可维护性和可扩展性
- 更清晰的代码结构