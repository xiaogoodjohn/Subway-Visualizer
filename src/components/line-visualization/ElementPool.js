// SVG元素池，用于复用SVG元素以提高性能
export class ElementPool {
  constructor() {
    this.pools = {
      circle: [],
      rect: [],
      line: [],
      path: [],
      text: [],
      g: []
    };
    this.totalCreated = 0;
    this.totalReused = 0;
  }

  // 获取元素
  acquire(type, container) {
    const pool = this.pools[type];
    if (pool && pool.length > 0) {
      this.totalReused++;
      const element = pool.pop();
      // 重置元素属性
      this.resetElement(element, type);
      return element;
    } else {
      this.totalCreated++;
      return this.createElement(type, container);
    }
  }

  // 释放元素
  release(element, type) {
    const pool = this.pools[type];
    if (pool) {
      // 从DOM中移除但保留在池中
      element.remove();
      pool.push(element);
    }
  }

  // 创建新元素
  createElement(type, container) {
    switch (type) {
      case 'circle':
        return container.append('circle');
      case 'rect':
        return container.append('rect');
      case 'line':
        return container.append('line');
      case 'path':
        return container.append('path');
      case 'text':
        return container.append('text');
      case 'g':
        return container.append('g');
      default:
        return container.append('div');
    }
  }

  // 重置元素属性
  resetElement(element, type) {
    element
      .attr('class', null)
      .attr('transform', null)
      .attr('x', null)
      .attr('y', null)
      .attr('cx', null)
      .attr('cy', null)
      .attr('r', null)
      .attr('width', null)
      .attr('height', null)
      .attr('x1', null)
      .attr('y1', null)
      .attr('x2', null)
      .attr('y2', null)
      .attr('d', null)
      .attr('text-anchor', null)
      .attr('font-size', null)
      .attr('fill', null)
      .attr('stroke', null)
      .attr('stroke-width', null)
      .attr('stroke-dasharray', null)
      .attr('opacity', null)
      .style('cursor', null)
      .style('display', null)
      .html('');
    
    // 清除所有事件监听器
    element.on('click', null);
    element.on('mouseover', null);
    element.on('mouseout', null);
    
    return element;
  }

  // 批量释放元素
  releaseAll(elements, type) {
    elements.forEach(element => {
      this.release(element, type);
    });
  }

  // 清空池
  clearPool(type) {
    if (type) {
      this.pools[type] = [];
    } else {
      Object.keys(this.pools).forEach(key => {
        this.pools[key] = [];
      });
    }
  }

  // 获取池统计信息
  getStats() {
    const stats = {};
    Object.keys(this.pools).forEach(type => {
      stats[type] = this.pools[type].length;
    });
    
    return {
      poolSizes: stats,
      totalCreated: this.totalCreated,
      totalReused: this.totalReused,
      reuseRate: this.totalCreated > 0 ? (this.totalReused / (this.totalCreated + this.totalReused) * 100).toFixed(1) + '%' : '0%'
    };
  }

  // 打印统计信息
  logStats() {
    const stats = this.getStats();
    console.group('🔄 元素池统计信息');
    console.log('池大小:', stats.poolSizes);
    console.log('总创建数:', stats.totalCreated);
    console.log('总复用数:', stats.totalReused);
    console.log('复用率:', stats.reuseRate);
    console.groupEnd();
  }
}

// 全局元素池实例
export const elementPool = new ElementPool();