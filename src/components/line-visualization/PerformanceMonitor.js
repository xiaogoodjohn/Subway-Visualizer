// 性能监控工具
export class PerformanceMonitor {
  constructor() {
    this.metrics = {
      renderTimes: [],
      interactionTimes: [],
      memoryUsage: [],
      frameDrops: 0
    };
    this.isMonitoring = false;
    this.observer = null;
  }

  // 开始监控
  startMonitoring() {
    if (this.isMonitoring) return;
    this.isMonitoring = true;

    // 监控渲染性能
    this.observeRenderPerformance();
    
    // 监控内存使用
    this.observeMemoryUsage();
    
    // 监控帧率
    this.observeFrameRate();
    
    console.log('性能监控已启动');
  }

  // 停止监控
  stopMonitoring() {
    this.isMonitoring = false;
    if (this.observer) {
      this.observer.disconnect();
    }
    console.log('性能监控已停止');
  }

  // 监控渲染性能
  observeRenderPerformance() {
    // 重写 console.time 和 console.timeEnd 来捕获渲染时间
    const originalTime = console.time;
    const originalTimeEnd = console.timeEnd;

    console.time = (label) => {
      if (label.includes('render')) {
        this.renderStart = performance.now();
      }
      originalTime.call(console, label);
    };

    console.timeEnd = (label) => {
      if (label.includes('render') && this.renderStart) {
        const duration = performance.now() - this.renderStart;
        this.metrics.renderTimes.push({
          timestamp: Date.now(),
          duration: duration,
          label: label
        });
        
        // 如果渲染时间超过16ms，记录为性能问题
        if (duration > 16) {
          console.warn(`渲染性能警告: ${label} 耗时 ${duration.toFixed(2)}ms`);
        }
      }
      originalTimeEnd.call(console, label);
    };
  }

  // 监控内存使用
  observeMemoryUsage() {
    if (!performance.memory) {
      console.warn('当前浏览器不支持内存监控');
      return;
    }

    const checkMemory = () => {
      if (!this.isMonitoring) return;
      
      const memory = performance.memory;
      this.metrics.memoryUsage.push({
        timestamp: Date.now(),
        used: memory.usedJSHeapSize,
        total: memory.totalJSHeapSize,
        limit: memory.jsHeapSizeLimit
      });

      // 如果内存使用超过80%，发出警告
      const usageRatio = memory.usedJSHeapSize / memory.jsHeapSizeLimit;
      if (usageRatio > 0.8) {
        console.warn(`内存使用警告: ${(usageRatio * 100).toFixed(1)}% (${(memory.usedJSHeapSize / 1024 / 1024).toFixed(1)}MB)`);
      }

      setTimeout(checkMemory, 5000); // 每5秒检查一次
    };

    checkMemory();
  }

  // 监控帧率
  observeFrameRate() {
    let lastTime = performance.now();
    let frameCount = 0;
    let frameDrops = 0;

    const checkFrameRate = (currentTime) => {
      if (!this.isMonitoring) return;
      
      frameCount++;
      const deltaTime = currentTime - lastTime;
      
      // 每秒计算一次帧率
      if (deltaTime >= 1000) {
        const fps = Math.round((frameCount * 1000) / deltaTime);
        
        // 如果帧率低于30，记录为性能问题
        if (fps < 30) {
          frameDrops++;
          this.metrics.frameDrops = frameDrops;
          console.warn(`帧率警告: ${fps} FPS (低于30 FPS)`);
        }
        
        console.log(`当前帧率: ${fps} FPS`);
        frameCount = 0;
        lastTime = currentTime;
      }
      
      requestAnimationFrame(checkFrameRate);
    };

    requestAnimationFrame(checkFrameRate);
  }

  // 记录交互时间
  recordInteraction(type, duration) {
    this.metrics.interactionTimes.push({
      timestamp: Date.now(),
      type: type,
      duration: duration
    });

    // 如果交互时间超过100ms，记录为性能问题
    if (duration > 100) {
      console.warn(`交互性能警告: ${type} 耗时 ${duration.toFixed(2)}ms`);
    }
  }

  // 获取性能报告
  getPerformanceReport() {
    const report = {
      summary: this.generateSummary(),
      details: this.metrics
    };
    return report;
  }

  // 生成性能摘要
  generateSummary() {
    const renderTimes = this.metrics.renderTimes;
    const interactionTimes = this.metrics.interactionTimes;
    const memoryUsage = this.metrics.memoryUsage;

    const avgRenderTime = renderTimes.length > 0 
      ? renderTimes.reduce((sum, item) => sum + item.duration, 0) / renderTimes.length 
      : 0;

    const avgInteractionTime = interactionTimes.length > 0
      ? interactionTimes.reduce((sum, item) => sum + item.duration, 0) / interactionTimes.length
      : 0;

    const currentMemory = memoryUsage.length > 0 
      ? memoryUsage[memoryUsage.length - 1] 
      : null;

    return {
      avgRenderTime: avgRenderTime.toFixed(2) + 'ms',
      avgInteractionTime: avgInteractionTime.toFixed(2) + 'ms',
      totalRenderCalls: renderTimes.length,
      totalInteractions: interactionTimes.length,
      frameDrops: this.metrics.frameDrops,
      currentMemoryUsage: currentMemory 
        ? `${(currentMemory.used / 1024 / 1024).toFixed(1)}MB (${((currentMemory.used / currentMemory.limit) * 100).toFixed(1)}%)`
        : 'N/A',
      performanceIssues: {
        slowRenders: renderTimes.filter(item => item.duration > 16).length,
        slowInteractions: interactionTimes.filter(item => item.duration > 100).length,
        memoryIssues: currentMemory && (currentMemory.used / currentMemory.limit) > 0.8 ? 1 : 0
      }
    };
  }

  // 清除指标
  clearMetrics() {
    this.metrics = {
      renderTimes: [],
      interactionTimes: [],
      memoryUsage: [],
      frameDrops: 0
    };
    console.log('性能指标已清除');
  }

  // 在控制台显示性能报告
  logPerformanceReport() {
    const report = this.getPerformanceReport();
    console.group('🔍 地铁可视化性能报告');
    console.log('📊 性能摘要:', report.summary);
    console.log('📈 详细指标:', report.details);
    console.groupEnd();
  }
}

// 创建全局性能监控实例
export const performanceMonitor = new PerformanceMonitor();

// 便捷函数
export const startPerformanceMonitoring = () => performanceMonitor.startMonitoring();
export const stopPerformanceMonitoring = () => performanceMonitor.stopMonitoring();
export const recordInteractionPerformance = (type, startTime) => {
  const duration = performance.now() - startTime;
  performanceMonitor.recordInteraction(type, duration);
};
export const getPerformanceReport = () => performanceMonitor.getPerformanceReport();
export const logPerformanceReport = () => performanceMonitor.logPerformanceReport();