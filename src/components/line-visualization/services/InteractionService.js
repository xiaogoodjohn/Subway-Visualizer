// 交互服务 - 统一处理所有交互事件
import * as d3 from 'd3';
import { TooltipService } from './TooltipService.js';
import { StatusColorService } from './StatusColorService.js';

export class InteractionService {
  // 设置事件委托
  static setupEventDelegation(container, tooltip, data, interactionConfig = {}) {
    const {
      elementType = 'default',
      highlightCallback = null,
      unhighlightCallback = null
    } = interactionConfig;

    container.on('mouseover', (event) => {
      const target = event.target.closest('.interactive-element');
      if (target) {
        const d = d3.select(target).datum();
        this.handleMouseOver(target, d, tooltip, elementType, data, highlightCallback);
      }
    }).on('mouseout', (event) => {
      const target = event.target.closest('.interactive-element');
      if (target) {
        const d = d3.select(target).datum();
        this.handleMouseOut(target, d, tooltip, elementType, unhighlightCallback);
      }
    });
  }

  // 处理鼠标悬停事件
  static handleMouseOver(target, data, tooltip, elementType, allData, highlightCallback) {
    const element = d3.select(target);
    
    // 执行高亮回调
    if (highlightCallback) {
      highlightCallback(element, data);
    } else {
      // 默认高亮逻辑
      this.defaultHighlight(element, elementType, data);
    }
    
    // 显示工具提示
    TooltipService.show(event, data, this.getElementTypeLabel(elementType), tooltip, allData.stations);
  }

  // 处理鼠标移出事件
  static handleMouseOut(target, data, tooltip, elementType, unhighlightCallback) {
    const element = d3.select(target);
    
    // 执行取消高亮回调
    if (unhighlightCallback) {
      unhighlightCallback(element, data);
    } else {
      // 默认取消高亮逻辑
      this.defaultUnhighlight(element, elementType, data);
    }
    
    // 隐藏工具提示
    TooltipService.hide(tooltip);
  }

  // 默认高亮逻辑
  static defaultHighlight(element, elementType, data) {
    switch (elementType) {
      case 'tunnel':
        element.select('.main-track').attr('stroke-width', data.type === 'single' ? 10 : 6);
        break;
      case 'station':
        if (data.type === 'ventilation_shaft') {
          element.select('rect')
            .attr('x', -18)
            .attr('y', -18)
            .attr('width', 36)
            .attr('height', 36);
        } else {
          element.select('circle').attr('r', 18);
        }
        break;
      case 'center-track':
      case 'siding':
        element.selectAll('line').attr('stroke-width', 3);
        break;
      default:
        // 通用高亮：增加边框或改变颜色
        const strokeElement = element.select('circle, rect, line');
        if (!strokeElement.empty()) {
          const currentColor = strokeElement.attr('stroke') || strokeElement.attr('fill');
          strokeElement.attr('stroke', StatusColorService.getHoverColor(currentColor));
        }
    }
  }

  // 默认取消高亮逻辑
  static defaultUnhighlight(element, elementType, data) {
    switch (elementType) {
      case 'tunnel':
        element.select('.main-track').attr('stroke-width', data.type === 'single' ? 8 : 4);
        break;
      case 'station':
        if (data.type === 'ventilation_shaft') {
          element.select('rect')
            .attr('x', -15)
            .attr('y', -15)
            .attr('width', 30)
            .attr('height', 30);
        } else {
          element.select('circle').attr('r', 15);
        }
        break;
      case 'center-track':
      case 'siding':
        element.selectAll('line').attr('stroke-width', (d, i, nodes) => {
          const originalWidth = d3.select(nodes[i]).attr('data-original-width') || 2;
          return originalWidth;
        });
        break;
      default:
        // 通用取消高亮：恢复原始样式
        const strokeElement = element.select('circle, rect, line');
        if (!strokeElement.empty()) {
          const originalColor = strokeElement.attr('data-original-color');
          if (originalColor) {
            strokeElement.attr('stroke', originalColor);
          }
        }
    }
  }

  // 获取元素类型标签
  static getElementTypeLabel(elementType) {
    const labels = {
      'tunnel': '区间',
      'station': '车站',
      'crossover': '渡线/折返线',
      'center-track': '停车线',
      'siding': '侧线',
      'depot': '车辆基地',
      'loop-indicator': '环线指示器',
      'tail-track': '尾轨'
    };
    return labels[elementType] || '元素';
  }

  // 创建交互组
  static createInteractiveGroup(container, className = '') {
    return container.append('g')
      .attr('class', `interactive-element ${className}`)
      .style('cursor', 'pointer');
  }

  // 为元素添加交互类
  static addInteractiveClass(element) {
    element.attr('class', (d) => {
      const existingClass = element.attr('class') || '';
      return existingClass.includes('interactive-element') 
        ? existingClass 
        : `${existingClass} interactive-element`;
    });
  }

  // 保存原始样式
  static saveOriginalStyles(element) {
    element.selectAll('circle, rect, line').each(function() {
      const el = d3.select(this);
      const currentStroke = el.attr('stroke');
      const currentStrokeWidth = el.attr('stroke-width');
      
      if (currentStroke) {
        el.attr('data-original-color', currentStroke);
      }
      if (currentStrokeWidth) {
        el.attr('data-original-width', currentStrokeWidth);
      }
    });
  }

  // 创建点击事件处理器
  static createClickHandler(callback) {
    return (event, data) => {
      event.stopPropagation();
      if (callback) {
        callback(data, event);
      }
    };
  }

  // 为元素添加点击事件
  static addClickEvent(element, callback) {
    element.on('click', this.createClickHandler(callback));
  }

  // 创建自定义高亮函数
  static createHighlightFunction(highlightConfig) {
    return (element, data) => {
      const {
        strokeWidth = null,
        strokeColor = null,
        fillColor = null,
        scale = null,
        custom = null
      } = highlightConfig;

      if (strokeWidth) {
        element.select('line, circle, rect').attr('stroke-width', strokeWidth);
      }
      
      if (strokeColor) {
        element.select('line, circle, rect').attr('stroke', strokeColor);
      }
      
      if (fillColor) {
        element.select('circle, rect').attr('fill', fillColor);
      }
      
      if (scale) {
        element.attr('transform', (d, i, nodes) => {
          const currentTransform = d3.select(nodes[i]).attr('transform') || '';
          return `${currentTransform} scale(${scale})`;
        });
      }
      
      if (custom && typeof custom === 'function') {
        custom(element, data);
      }
    };
  }
}