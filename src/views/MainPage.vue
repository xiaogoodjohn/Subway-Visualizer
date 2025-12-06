<template>
  <div
    class="main-page"
    @mousemove="handleGlobalMouseMove"
    :style="{ backgroundImage: (showBackground && backgroundImageUrl) ? `url(${backgroundImageUrl})` : 'none' }"
  >
    <header class="header glass-panel fade-in-down">
      <h2>中国地铁施工进度可视化</h2>
      <div class="center-controls">
        <div class="reveal-wrapper reveal-effect">
          <select class="fluent-select" v-model="selectedCityCode" @change="onCityChange">
            <option disabled value="">选择城市</option>
            <option v-for="city in cities" :key="city.code" :value="city.code">{{ city.name }}</option>
          </select>
          <div class="reveal-border"></div>
        </div>
        
        <div class="reveal-wrapper reveal-effect" :class="{ disabled: !selectedCityCode }">
          <select class="fluent-select" v-model="selectedLineCode" @change="onLineChange" :disabled="!selectedCityCode">
            <option disabled value="">选择线路</option>
            <option v-for="line in lines" :key="line.code" :value="line.code">{{ line.name }}</option>
          </select>
          <div class="reveal-border"></div>
        </div>
      </div>
      <!-- Sidebar Toggle Button -->
      <button
        class="theme-toggle reveal-effect"
        @click="toggleSidebar"
        title="施工进度"
        :disabled="!selectedCityCode || !selectedLineCode"
      >
        📅
      </button>
      <!-- Legend Toggle Button -->
      <button class="theme-toggle reveal-effect" @click="toggleLegend" title="图例说明">
        📋
      </button>
      <!-- Background Toggle Button -->
      <button class="theme-toggle reveal-effect" @click="toggleBackground" title="切换背景">
        {{ showBackground ? '🖼️' : '⬜' }}
      </button>
      <!-- Theme Toggle Button -->
      <button class="theme-toggle reveal-effect" @click="toggleTheme" title="切换主题">
        {{ isDarkMode ? '🌙' : '☀️' }}
      </button>
    </header>
    <main class="visualization-container fade-in-up">
      <div class="content-card glass-panel" v-if="lineData || true">
        <LineVisualization v-if="lineData" :data="lineData" :logoUrl="currentLogoUrl" :cityCode="selectedCityCode" :lineCode="selectedLineCode" />
        <div v-else class="placeholder">
          <div class="placeholder-content">
            <span class="icon">🚇</span>
            <p>请先选择城市和线路以查看进度</p>
          </div>
        </div>
      </div>
    </main>
    <LegendWindow :isVisible="legendVisible" @close="closeLegend" />
    <Sidebar
      :is-open="sidebarVisible"
      :city-code="selectedCityCode"
      :line-code="selectedLineCode"
      :line-data="lineData"
      @close="closeSidebar"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import LineVisualization from '../components/LineVisualization.vue';
import LegendWindow from '../components/line-visualization/LegendWindow.vue';
import Sidebar from '../components/Sidebar.vue';
import { cityLineData } from '../data/city-line-config'; // 导入配置

const isDarkMode = ref(false);
const showBackground = ref(true);
const legendVisible = ref(false);
const sidebarVisible = ref(false);

// 从localStorage恢复主题设置
const restoreTheme = () => {
  const savedTheme = localStorage.getItem('subway-theme');
  if (savedTheme === 'dark') {
    isDarkMode.value = true;
    document.documentElement.setAttribute('data-theme', 'dark');
  } else {
    isDarkMode.value = false;
    document.documentElement.removeAttribute('data-theme');
  }
};

const toggleBackground = () => {
  showBackground.value = !showBackground.value;
  localStorage.setItem('subway-background', showBackground.value.toString());
};

const toggleTheme = () => {
  isDarkMode.value = !isDarkMode.value;
  const root = document.documentElement;
  if (isDarkMode.value) {
    root.setAttribute('data-theme', 'dark');
    localStorage.setItem('subway-theme', 'dark');
  } else {
    root.removeAttribute('data-theme');
    localStorage.setItem('subway-theme', 'light');
  }
};

const toggleLegend = () => {
  legendVisible.value = !legendVisible.value;
};

const closeLegend = () => {
  legendVisible.value = false;
};

const toggleSidebar = () => {
  sidebarVisible.value = !sidebarVisible.value;
};

const closeSidebar = () => {
  sidebarVisible.value = false;
};

// 清除本地存储中的城市和线路选择
const clearSelectionStorage = () => {
  localStorage.removeItem('subway-city');
  localStorage.removeItem('subway-line');
};

// onMounted removed to default to light mode

const handleGlobalMouseMove = (e) => {
  const targets = document.querySelectorAll('.reveal-effect');
  targets.forEach(target => {
    const rect = target.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    target.style.setProperty('--x', `${x}px`);
    target.style.setProperty('--y', `${y}px`);
  });
};

// 使用导入的 cityLineData

const selectedCityCode = ref('');
const selectedLineCode = ref('');
const lineData = ref(null);

// 恢复城市和线路选择
const restoreSelection = () => {
  const savedCity = localStorage.getItem('subway-city');
  const savedLine = localStorage.getItem('subway-line');
  
  // 只有当保存的城市在配置中存在时才恢复
  if (savedCity && cityLineData[savedCity]) {
    selectedCityCode.value = savedCity;
    
    // 只有当保存的线路在该城市中存在时才恢复
    if (savedLine && cityLineData[savedCity].lines[savedLine]) {
      selectedLineCode.value = savedLine;
    } else {
      // 如果线路不存在，但城市只有一条线路，自动选择它
      const cityLines = Object.keys(cityLineData[savedCity].lines);
      if (cityLines.length === 1) {
        selectedLineCode.value = cityLines[0];
      }
    }
  }
  // 移除else块，不设置默认城市和线路，保持空白状态让用户选择
};

onMounted(() => {
  // 恢复主题设置
  restoreTheme();
  
  // 恢复背景设置
  const savedBackground = localStorage.getItem('subway-background');
  if (savedBackground !== null) {
    showBackground.value = savedBackground === 'true';
  }
  
  // 恢复城市和线路选择
  restoreSelection();
  
  if (selectedCityCode.value && selectedLineCode.value) {
    onLineChange();
  }
});

const currentLogoUrl = computed(() => {
  if (!selectedCityCode.value) return '';
  return cityLineData[selectedCityCode.value]?.logo || '';
});

const backgroundImageUrl = computed(() => {
  if (!selectedCityCode.value || !selectedLineCode.value) return '';
  // 支持 jpg, png, webp, svg 格式
  const extensions = ['jpg', 'png', 'webp', 'svg'];
  for (const ext of extensions) {
    // Vite 静态资源需要放在 public 目录下
    const path = `/backgrounds/${selectedCityCode.value}/${selectedLineCode.value}/background.${ext}`;
    return path;
  }
  return '';
});

const cities = computed(() => Object.keys(cityLineData).map(key => ({ name: cityLineData[key].name, code: key })));
const lines = computed(() => {
  if (!selectedCityCode.value) return [];
  const cityLines = cityLineData[selectedCityCode.value].lines;
  return Object.keys(cityLines).map(key => ({ name: cityLines[key], code: key }));
});

const onCityChange = () => {
  selectedLineCode.value = '';
  lineData.value = null;
  
  // 保存城市选择到本地存储
  if (selectedCityCode.value) {
    localStorage.setItem('subway-city', selectedCityCode.value);
  }

  // Auto-select line if there's only one option
  const availableLines = lines.value;
  if (availableLines.length === 1) {
    selectedLineCode.value = availableLines[0].code;
    onLineChange();
  }
};

const onLineChange = async () => {
  if (selectedCityCode.value && selectedLineCode.value) {
    try {
      const dataModule = await import(`../data/${selectedCityCode.value}/${selectedLineCode.value}.js`);
      lineData.value = dataModule.default;
      
      // 保存线路选择到本地存储
      localStorage.setItem('subway-line', selectedLineCode.value);
    } catch (error) {
      console.error('Failed to load line data:', error);
      lineData.value = null;
    }
  }
};
</script>

<style scoped>
.main-page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background-color: #f3f3f3; /* Fallback */
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
}

.main-page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background-color: #f3f3f3;
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
}

.main-page:not([style*="background-image"]) {
  /* 默认背景：使用淡雅的网格图案，确保能体现毛玻璃效果 */
  background-color: #f5f7fa;
  background-image:
      linear-gradient(rgba(0, 0, 0, 0.05) 1px, transparent 1px),
      linear-gradient(90deg, rgba(0, 0, 0, 0.05) 1px, transparent 1px);
  background-size: 40px 40px;
}

/* 毛玻璃效果样式已移至 GlassEffectController.vue */

.header {
  padding: 0.5rem 2rem;
  height: 60px;
  box-sizing: border-box;
  border-bottom: 1px solid var(--fluent-border);
  box-shadow: var(--depth-shadow-rest);
  display: flex;
  justify-content: space-between;
  align-items: center;
  z-index: 100;
  flex-wrap: wrap;
  gap: 1rem;
}

.center-controls {
  display: flex;
  gap: 1rem;
  align-items: center;
  justify-content: center;
  flex: 1;
  margin: 0 1rem;
}

.theme-toggle {
  background: transparent;
  border: 1px solid transparent;
  font-size: 1.2rem;
  cursor: pointer;
  padding: 0.5rem;
  border-radius: var(--radius-sm);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.2s;
}

.theme-toggle:hover {
  background-color: var(--fluent-surface-hover);
}

.header h2 {
  margin: 0;
  font-weight: 600;
  font-size: 1.25rem;
}

.menu-container {
  display: flex;
  gap: 1rem;
}

@media (max-width: 768px) {
  .header {
    flex-direction: row;
    padding: 0.5rem 1rem;
    height: auto;
    min-height: 60px;
  }
  
  .header h2 {
    font-size: 1rem;
    margin: 0;
  }

  .menu-container {
    flex-direction: row;
    width: auto;
    flex-grow: 1;
    justify-content: flex-end;
    flex-wrap: wrap;
  }

  .reveal-wrapper {
    width: auto;
    min-width: 100px;
  }

  .fluent-select {
    width: 100%;
  }
}

/* Reveal Wrapper for Inputs */
.reveal-wrapper {
  position: relative;
  border-radius: var(--radius-sm);
  background: rgba(255, 255, 255, 0.5);
  padding: 1px; /* Space for border */
  --x: -100px;
  --y: -100px;
}

.reveal-border {
  position: absolute;
  top: 0; left: 0; width: 100%; height: 100%;
  border-radius: var(--radius-sm);
  z-index: 1;
  pointer-events: none;
  background: radial-gradient(
    80px circle at var(--x) var(--y),
    rgba(0, 0, 0, 0.3),
    transparent 100%
  );
  opacity: 0.5;
  mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  mask-composite: exclude;
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor;
}

.fluent-select {
  position: relative;
  z-index: 2;
  padding: 6px 12px;
  border: none;
  border-radius: var(--radius-sm);
  background-color: var(--fluent-input-bg);
  font-size: 0.9rem;
  color: var(--fluent-text-primary);
  outline: none;
  min-width: 120px;
  cursor: pointer;
  transition: background-color 0.2s, color 0.2s;
}

.fluent-select:hover {
  background-color: var(--fluent-input-bg-hover);
}

.fluent-select:focus {
  background-color: var(--fluent-input-bg-focus);
  box-shadow: 0 0 0 2px var(--fluent-accent);
}

.fluent-select option {
  background-color: rgba(255, 255, 255, 0.9); /* Semi-transparent white */
  color: #202020;
}

@media (prefers-color-scheme: dark) {
  .fluent-select option {
    background-color: rgba(45, 45, 45, 0.9); /* Semi-transparent dark grey */
    color: #f5f5f5;
  }
}

.reveal-wrapper.disabled {
  opacity: 0.6;
  pointer-events: none;
}

.visualization-container {
  flex-grow: 1;
  padding: 2rem;
  overflow: hidden;
  position: relative;
}

@media (max-width: 768px) {
  .visualization-container {
    padding: 0.5rem;
  }
  
  .content-card {
    border-radius: var(--radius-sm);
  }
}

.content-card {
  height: 100%;
  border-radius: var(--radius-lg);
  box-shadow: var(--depth-shadow-rest);
  overflow: hidden;
  position: relative;
  transition: transform 0.3s var(--motion-spring), box-shadow 0.3s var(--motion-spring);
}

.content-card:hover {
  box-shadow: var(--depth-shadow-hover);
}

.placeholder {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100%;
  color: var(--fluent-text-secondary);
}

.placeholder-content {
  text-align: center;
  opacity: 0.6;
}

.icon {
  font-size: 3rem;
  display: block;
  margin-bottom: 1rem;
  animation: float 3s ease-in-out infinite;
}

@keyframes float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-10px); }
}

/* Entry Animations */
@keyframes fadeInDown {
  from { opacity: 0; transform: translateY(-20px); }
  to { opacity: 1; transform: translateY(0); }
}

@keyframes fadeInUp {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

.fade-in-down {
  animation: fadeInDown 0.6s var(--motion-spring) forwards;
}

.fade-in-up {
  opacity: 0;
  animation: fadeInUp 0.6s var(--motion-spring) forwards;
  animation-delay: 0.1s;
}
</style>