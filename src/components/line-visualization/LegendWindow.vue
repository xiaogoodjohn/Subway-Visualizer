<template>
  <div class="legend-window glass-panel" v-show="isVisible" :class="{ 'legend-window-visible': isVisible }">
    <div class="legend-header">
      <h3 class="legend-title">图例说明</h3>
      <button @click="closeLegend" class="close-button">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
          <path d="M2.343 2.343a1 1 0 0 1 1.414 0L8 6.586l4.243-4.243a1 1 0 1 1 1.414 1.414L9.414 8l4.243 4.243a1 1 0 0 1-1.414 1.414L8 9.414l-4.243 4.243a1 1 0 0 1-1.414-1.414L6.586 8 2.343 3.757a1 1 0 0 1 0-1.414z"/>
        </svg>
      </button>
    </div>
    
    <div class="legend-content">
      <div class="legend-section">
        <h4 class="section-title">车站状态</h4>
        <div class="legend-item">
          <div class="station-legend station-operating"></div>
          <span>运营中车站</span>
        </div>
        <div class="legend-item">
          <div class="station-legend station-under-construction"></div>
          <span>改造中车站</span>
        </div>
        <div class="legend-item">
          <div class="station-legend station-planned"></div>
          <span>暂缓开通车站</span>
        </div>
        <div class="legend-item">
          <div class="station-legend station-transfer"></div>
          <span>换乘车站</span>
        </div>
      </div>

      <div class="legend-section">
        <h4 class="section-title">线路元素</h4>
        <div class="legend-item">
          <div class="track-legend track-up"></div>
          <span>上行线</span>
        </div>
        <div class="legend-item">
          <div class="track-legend track-down"></div>
          <span>下行线</span>
        </div>
        <div class="legend-item">
          <div class="track-legend track-tail"></div>
          <span>尽头线</span>
        </div>
        <div class="legend-item">
          <div class="track-legend track-dashed"></div>
          <span>废弃/规划线路</span>
        </div>
      </div>

      <div class="legend-section">
        <h4 class="section-title">轨道设施</h4>
        <div class="legend-item">
          <div class="facility-legend facility-crossover"></div>
          <span>渡线</span>
        </div>
        <div class="legend-item">
          <div class="facility-legend facility-siding"></div>
          <span>存车线</span>
        </div>
        <div class="legend-item">
          <div class="facility-legend facility-depot"></div>
          <span>车辆段/停车场</span>
        </div>
        <div class="legend-item">
          <div class="facility-legend facility-loop"></div>
          <span>环形线</span>
        </div>
      </div>

      <div class="legend-section">
        <h4 class="section-title">特殊标记</h4>
        <div class="legend-item">
          <div class="special-legend special-start"></div>
          <span>起点站</span>
        </div>
        <div class="legend-item">
          <div class="special-legend special-end"></div>
          <span>终点站</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, defineProps, defineEmits } from 'vue';

const props = defineProps({
  isVisible: { type: Boolean, default: false }
});

const emit = defineEmits(['close']);

const closeLegend = () => {
  emit('close');
};
</script>

<style scoped>
.legend-window {
  position: fixed;
  top: 80px;
  right: 20px;
  width: 320px;
  max-height: 70vh;
  border-radius: var(--radius-lg);
  z-index: 1000;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: var(--fluent-surface);
  backdrop-filter: blur(20px) saturate(125%);
  -webkit-backdrop-filter: blur(20px) saturate(125%);
  border: 1px solid rgba(255, 255, 255, 0.5);
  box-shadow: var(--depth-shadow-hover);
  transform: translateY(-20px) scale(0.95);
  opacity: 0;
  transition: all 0.3s var(--motion-spring);
  pointer-events: none;
}

.legend-window-visible {
  transform: translateY(0) scale(1);
  opacity: 1;
  pointer-events: auto;
}

.legend-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.08);
  background: rgba(255, 255, 255, 0.1);
}

.legend-title {
  margin: 0;
  font-size: 1.1rem;
  font-weight: 600;
  color: var(--fluent-text-primary);
}

.close-button {
  background: transparent;
  border: none;
  color: var(--fluent-text-secondary);
  cursor: pointer;
  width: 32px;
  height: 32px;
  border-radius: var(--radius-sm);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s var(--motion-spring);
}

.close-button:hover {
  background-color: rgba(0, 0, 0, 0.05);
  color: var(--fluent-text-primary);
}

.legend-content {
  flex: 1;
  overflow-y: auto;
  padding: 16px 20px;
}

.legend-section {
  margin-bottom: 20px;
}

.legend-section:last-child {
  margin-bottom: 0;
}

.section-title {
  margin: 0 0 12px 0;
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--fluent-text-primary);
  opacity: 0.8;
}

.legend-item {
  display: flex;
  align-items: center;
  margin-bottom: 8px;
  font-size: 0.85rem;
  color: var(--fluent-text-secondary);
}

.legend-item:last-child {
  margin-bottom: 0;
}

/* 车站图例样式 */
.station-legend {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  margin-right: 12px;
  position: relative;
}

.station-operating {
  background-color: #ffffff;
  border: 2px solid #e74c3c;
}

.station-under-construction {
  background-color: #f8f9fa;
  border: 2px solid #f39c12;
}

.station-planned {
  background-color: #f8f9fa;
  border: 2px dashed #95a5a6;
}

.station-transfer {
  background-color: #ffffff;
  border: 2px solid #3498db;
  box-shadow: 0 0 0 2px rgba(52, 152, 219, 0.3);
}

/* 线路图例样式 */
.track-legend {
  width: 32px;
  height: 4px;
  margin-right: 12px;
  border-radius: 2px;
}

.track-up {
  background-color: #e74c3c;
}

.track-down {
  background-color: #3498db;
}

.track-tail {
  background-color: #95a5a6;
}

.track-dashed {
  background: repeating-linear-gradient(
    90deg,
    #95a5a6,
    #95a5a6 4px,
    transparent 4px,
    transparent 8px
  );
}

/* 设施图例样式 */
.facility-legend {
  width: 20px;
  height: 20px;
  margin-right: 12px;
  position: relative;
}

.facility-crossover {
  background: linear-gradient(45deg, transparent 40%, #2ecc71 40%, #2ecc71 60%, transparent 60%),
              linear-gradient(-45deg, transparent 40%, #2ecc71 40%, #2ecc71 60%, transparent 60%);
}

.facility-siding {
  background-color: #9b59b6;
  border-radius: 2px;
}

.facility-depot {
  background-color: #34495e;
  border-radius: 3px;
  position: relative;
}

.facility-depot::after {
  content: '';
  position: absolute;
  top: -2px;
  right: -2px;
  width: 6px;
  height: 6px;
  background-color: #e74c3c;
  border-radius: 50%;
}

.facility-loop {
  width: 20px;
  height: 20px;
  border: 2px solid #16a085;
  border-radius: 50%;
  background: transparent;
}

/* 特殊标记图例样式 */
.special-legend {
  width: 20px;
  height: 20px;
  margin-right: 12px;
  position: relative;
}

.special-start {
  background-color: #2ecc71;
  clip-path: polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%);
}

.special-end {
  background-color: #e74c3c;
  border-radius: 50%;
}

/* 滚动条样式 */
.legend-content::-webkit-scrollbar {
  width: 6px;
}

.legend-content::-webkit-scrollbar-track {
  background: rgba(0, 0, 0, 0.05);
  border-radius: 3px;
}

.legend-content::-webkit-scrollbar-thumb {
  background: rgba(0, 0, 0, 0.2);
  border-radius: 3px;
}

.legend-content::-webkit-scrollbar-thumb:hover {
  background: rgba(0, 0, 0, 0.3);
}

/* Dark Mode滚动条样式 */
[data-theme='dark'] .legend-content::-webkit-scrollbar-track {
  background: rgba(255, 255, 255, 0.05);
}

[data-theme='dark'] .legend-content::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.2);
}

[data-theme='dark'] .legend-content::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 255, 255, 0.3);
}

/* Dark Mode下的一些样式调整 */
[data-theme='dark'] .legend-header {
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  background: rgba(255, 255, 255, 0.05);
}

[data-theme='dark'] .close-button:hover {
  background-color: rgba(255, 255, 255, 0.1);
}
</style>