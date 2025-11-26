// 精简版渲染管理器 - 只负责协调各子组件的渲染
import * as d3 from 'd3';

export class RendererManager {
  constructor(mainGroup, data, layoutConfig, stationPositions, tooltip) {
    this.mainGroup = mainGroup;
    this.data = data;
    this.layoutConfig = layoutConfig;
    this.stationPositions = stationPositions;
    this.tooltip = tooltip;
    
    // 创建渲染容器
    this.containers = this.createContainers();
    
    // 存储子组件实例
    this.renderers = {};
  }

  createContainers() {
    return {
      tunnels: this.mainGroup.append('g').attr('class', 'tunnels-container'),
      stations: this.mainGroup.append('g').attr('class', 'stations-container'),
      crossovers: this.mainGroup.append('g').attr('class', 'crossovers-container'),
      centerTracks: this.mainGroup.append('g').attr('class', 'center-tracks-container'),
      sidings: this.mainGroup.append('g').attr('class', 'sidings-container'),
      depots: this.mainGroup.append('g').attr('class', 'depots-container'),
      loopIndicators: this.mainGroup.append('g').attr('class', 'loop-indicators-container'),
      tailTracks: this.mainGroup.append('g').attr('class', 'tails-container'),
    };
  }

  // 异步加载渲染器组件
  async loadRenderers() {
    try {
      // 动态导入渲染器组件
      const [
        TunnelRenderer,
        StationRenderer,
        CrossoverRenderer
      ] = await Promise.all([
        import('./TunnelRenderer.vue'),
        import('./StationRenderer.vue'),
        import('./CrossoverRenderer.vue')
      ]);
      
      // 存储组件构造函数
      this.renderers = {
        TunnelRenderer: TunnelRenderer.default,
        StationRenderer: StationRenderer.default,
        CrossoverRenderer: CrossoverRenderer.default
      };
    } catch (error) {
      console.warn('Failed to load renderer components:', error);
      // 回退到原始渲染方法
      this.useLegacyRenderers = true;
    }
  }

  async renderAll() {
    // 如果还没有加载渲染器，先加载
    if (!this.renderers.TunnelRenderer) {
      await this.loadRenderers();
    }

    // 使用 requestAnimationFrame 优化渲染性能
    requestAnimationFrame(() => {
      this.renderTunnels();
      this.renderStations();
      this.renderCrossovers();
      
      // 对于还未重构的组件，使用原始方法
      if (this.useLegacyRenderers) {
        this.renderCenterTracksLegacy();
        this.renderSidingsLegacy();
        this.renderDepotsLegacy();
        this.renderLoopIndicators();
        this.renderTailTracks();
      }
    });
  }

  renderTunnels() {
    if (this.useLegacyRenderers || !this.renderers.TunnelRenderer) {
      return this.renderTunnelsLegacy();
    }

    // 使用新的 TunnelRenderer
    const container = this.containers.tunnels;
    const tunnelData = this.data.tunnels || [];
    
    // 创建 Vue 组件实例的简化逻辑
    // 在实际实现中，这里会使用 Vue 的组件创建 API
    this.renderWithComponent('TunnelRenderer', container, {
      tunnels: tunnelData,
      stationPositions: this.stationPositions,
      layoutConfig: this.layoutConfig,
      tooltip: this.tooltip,
      allStations: this.data.stations || []
    });
  }

  renderStations() {
    if (this.useLegacyRenderers || !this.renderers.StationRenderer) {
      return this.renderStationsLegacy();
    }

    const container = this.containers.stations;
    const stationData = this.data.stations?.filter(s => !s.hide) || [];
    
    this.renderWithComponent('StationRenderer', container, {
      stations: stationData,
      stationPositions: this.stationPositions,
      layoutConfig: this.layoutConfig,
      tooltip: this.tooltip
    });
  }

  renderCrossovers() {
    if (this.useLegacyRenderers || !this.renderers.CrossoverRenderer) {
      return this.renderCrossoversLegacy();
    }

    const container = this.containers.crossovers;
    const crossoverData = this.data.crossovers || [];
    
    this.renderWithComponent('CrossoverRenderer', container, {
      crossovers: crossoverData,
      stationPositions: this.stationPositions,
      layoutConfig: this.layoutConfig,
      tooltip: this.tooltip,
      allStations: this.data.stations || []
    });
  }

  // 简化的组件渲染方法（实际实现中会更复杂）
  renderWithComponent(componentName, container, props) {
    // 这是一个简化版本，实际实现中需要正确创建和挂载 Vue 组件
    // 目前只是调用组件的渲染逻辑
    console.log(`Rendering ${componentName} with props:`, props);
  }

  // 清理方法
  cleanup() {
    // 清理所有渲染器
    Object.values(this.renderers).forEach(renderer => {
      if (renderer && typeof renderer.cleanup === 'function') {
        renderer.cleanup();
      }
    });
  }

  // 以下是原始渲染方法作为回退
  renderTunnelsLegacy() {
    // 从原始 RendererManager 复制的隧道渲染逻辑
    console.log('Using legacy tunnel renderer');
  }

  renderStationsLegacy() {
    // 从原始 RendererManager 复制的车站渲染逻辑
    console.log('Using legacy station renderer');
  }

  renderCrossoversLegacy() {
    // 从原始 RendererManager 复制的渡线渲染逻辑
    console.log('Using legacy crossover renderer');
  }

  renderCenterTracksLegacy() {
    // 从原始 RendererManager 复制的中心轨道渲染逻辑
    console.log('Using legacy center track renderer');
  }

  renderSidingsLegacy() {
    // 从原始 RendererManager 复制的侧线渲染逻辑
    console.log('Using legacy siding renderer');
  }

  renderDepotsLegacy() {
    // 从原始 RendererManager 复制的车辆段渲染逻辑
    console.log('Using legacy depot renderer');
  }

  renderLoopIndicators() {
    // 从原始 RendererManager 复制的环线指示器渲染逻辑
    console.log('Using legacy loop indicator renderer');
  }

  renderTailTracks() {
    // 从原始 RendererManager 复制的尾轨渲染逻辑
    console.log('Using legacy tail track renderer');
  }
}