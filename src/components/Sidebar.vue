<template>
  <div class="sidebar glass-panel" :class="{ 'open': isOpen }">
    <div class="sidebar-header">
      <h3>{{ currentLineName }} 施工进度</h3>
      <button class="close-btn" @click="closeSidebar">×</button>
    </div>
    <div class="timeline-container">
      <div class="timeline" v-if="timelineEvents.length > 0">
        <div 
          class="timeline-item" 
          v-for="(event, index) in paginatedEvents" 
          :key="index"
        >
          <div class="timeline-marker"></div>
          <div class="timeline-content">
            <div class="timeline-title">{{ event.title }}</div>
            <div class="timeline-date">{{ event.date }}</div>
          </div>
        </div>
      </div>
      <div class="no-events" v-else>
        暂无施工进度信息
      </div>
    </div>
    <div class="pagination" v-if="timelineEvents.length > itemsPerPage">
      <button
        class="page-btn"
        :disabled="currentPage === 1"
        @click="prevPage"
      >
        <
      </button>
      <span class="page-info">{{ currentPage }} / {{ totalPages }}</span>
      <button 
        class="page-btn" 
        :disabled="currentPage === totalPages" 
        @click="nextPage"
      >
        >
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue';
import { cityLineData } from '../data/city-line-config.js';

const props = defineProps({
  isOpen: {
    type: Boolean,
    default: false
  },
  cityCode: {
    type: String,
    default: ''
  },
  lineCode: {
    type: String,
    default: ''
  },
  lineData: {
    type: Object,
    default: null
  }
});

// 当前线路名称
const currentLineName = computed(() => {
  if (!props.cityCode || !props.lineCode) return '未知线路';
  
  // 从配置中获取城市和线路名称
  if (cityLineData[props.cityCode] && cityLineData[props.cityCode].lines[props.lineCode]) {
    return `${cityLineData[props.cityCode].name}地铁${cityLineData[props.cityCode].lines[props.lineCode]}`;
  }
  
  // 默认返回
  return `${props.cityCode}地铁${props.lineCode}`;
});

const emit = defineEmits(['close']);

// 分页相关
const currentPage = ref(1);
const itemsPerPage = ref(10);

// 时间线事件数据（模拟数据）
const timelineEvents = computed(() => {
  // 实际应用中应该从线路数据中提取事件
  // 这里先提供一些示例数据
  const events = [];
  
  if (props.lineData && props.lineData.stations) {
    // 从车站数据中提取事件
    props.lineData.stations.forEach(station => {
      if (station.status && station.name && !station.hide) {
        events.push({
          title: `${station.name}${getStatusDescription(station.status)}`,
          date: getRandomDate()
        });
      }
    });
  }
  
  // 从隧道数据中提取事件
  if (props.lineData && props.lineData.tunnels) {
    props.lineData.tunnels.forEach(tunnel => {
      if (tunnel.status && tunnel.source && tunnel.target) {
        events.push({
          title: `${getStationName(tunnel.source)}-${getStationName(tunnel.target)}区间${getStatusDescription(tunnel.status)}`,
          date: getRandomDate()
        });
      }
    });
  }
  
  // 从其他设施中提取事件
  if (props.lineData && props.lineData.depots) {
    props.lineData.depots.forEach(depot => {
      if (depot.status && depot.name) {
        events.push({
          title: `${depot.name}${getStatusDescription(depot.status)}`,
          date: getRandomDate()
        });
      }
    });
  }
  
  // 按日期排序（最新的在前面）
  return events.sort((a, b) => new Date(b.date) - new Date(a.date));
});

// 获取车站名称
const getStationName = (stationId) => {
  if (!props.lineData || !props.lineData.stations) return stationId;
  
  const station = props.lineData.stations.find(s => s.id === stationId);
  return station ? station.name : stationId;
};

// 获取状态描述
const getStatusDescription = (status) => {
  const statusMap = {
    '运营中': '主体结构施工完成',
    '试运行': '进入试运行阶段',
    '装修': '正在进行装修工程',
    '铺轨': '开始铺轨作业',
    '已贯通': '区间盾构贯通',
    '盾构施工中': '盾构机正在掘进',
    '建设中': '正在进行主体建设',
    '桩基施工': '正在进行桩基施工',
    '改造中': '正在进行改造工程',
    '暂缓开通': '暂缓开通',
    '未施工': '暂未开始施工'
  };
  
  return statusMap[status] || `${status}相关工作`;
};

// 生成随机日期（用于示例数据）
const getRandomDate = () => {
  const now = new Date();
  const daysAgo = Math.floor(Math.random() * 365);
  const randomDate = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000);
  return randomDate.toISOString().split('T')[0].replace(/-/g, '/');
};

// 分页计算
const totalPages = computed(() => {
  return Math.ceil(timelineEvents.value.length / itemsPerPage.value);
});

const paginatedEvents = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage.value;
  const end = start + itemsPerPage.value;
  return timelineEvents.value.slice(start, end);
});

// 分页方法
const prevPage = () => {
  if (currentPage.value > 1) {
    currentPage.value--;
  }
};

const nextPage = () => {
  if (currentPage.value < totalPages.value) {
    currentPage.value++;
  }
};

// 关闭侧栏
const closeSidebar = () => {
  emit('close');
};

// 监听线路数据变化，重置分页
watch(() => props.lineData, () => {
  currentPage.value = 1;
}, { deep: true });

// 监听 isOpen 变化
watch(() => props.isOpen, (newVal) => {
  if (newVal) {
    // 侧栏打开时重置到第一页
    currentPage.value = 1;
  }
});
</script>

<style scoped>
.sidebar {
  position: fixed;
  top: 0;
  right: 0;
  width: 350px;
  height: 100vh;
  background: var(--fluent-surface);
  backdrop-filter: blur(var(--glass-blur-amount)) saturate(var(--glass-saturation));
  -webkit-backdrop-filter: blur(var(--glass-blur-amount)) saturate(var(--glass-saturation));
  border-left: 1px solid rgba(255, 255, 255, 0.5);
  box-shadow: -2px 0 8px rgba(0, 0, 0, 0.1);
  transform: translateX(100%);
  transition: transform 0.3s var(--motion-spring);
  z-index: 1000;
  display: flex;
  flex-direction: column;
}

/* 确保毛玻璃效果在所有情况下都生效 */
.sidebar.glass-panel {
  background: var(--fluent-surface) !important;
  backdrop-filter: blur(var(--glass-blur-amount)) saturate(var(--glass-saturation)) !important;
  -webkit-backdrop-filter: blur(var(--glass-blur-amount)) saturate(var(--glass-saturation)) !important;
}

.sidebar.open {
  transform: translateX(0);
}

.sidebar-header {
  padding: 1rem;
  border-bottom: 1px solid var(--fluent-border);
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.sidebar-header h3 {
  margin: 0;
  font-size: 1.2rem;
  font-weight: 600;
}

.close-btn {
  background: transparent;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
  padding: 0;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.2s;
}

.close-btn:hover {
  background-color: rgba(0, 0, 0, 0.05);
}

.timeline-container {
  flex: 1;
  overflow-y: auto;
  padding: 1rem;
}

.timeline {
  position: relative;
  padding-left: 20px;
}

.timeline::before {
  content: '';
  position: absolute;
  left: 1px;
  top: 10px;
  bottom: 0;
  width: 2px;
  background: var(--fluent-accent);
}

.timeline-item {
  position: relative;
  margin-bottom: 1.5rem;
  padding-left: 20px;
}

.timeline-marker {
  position: absolute;
  left: -26px;
  top: 5px;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: var(--fluent-accent);
  border: 2px solid white;
  box-shadow: 0 0 0 2px var(--fluent-accent);
}

.timeline-content {
  background: rgba(255, 255, 255, 0.7);
  border-radius: var(--radius-sm);
  padding: 0.75rem;
  box-shadow: var(--depth-shadow-rest);
}

.timeline-title {
  font-weight: 500;
  margin-bottom: 0.25rem;
}

.timeline-date {
  font-size: 0.85rem;
  color: var(--fluent-text-secondary);
}

.no-events {
  text-align: center;
  color: var(--fluent-text-secondary);
  padding: 2rem;
}

.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 1rem;
  border-top: 1px solid var(--fluent-border);
  gap: 1rem;
}

.page-btn {
  background: transparent;
  border: 1px solid var(--fluent-border);
  width: 32px;
  height: 32px;
  border-radius: var(--radius-sm);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.page-btn:hover:not(:disabled) {
  background-color: var(--fluent-surface-hover);
  border-color: var(--fluent-accent);
}

.page-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.page-info {
  font-size: 0.9rem;
  color: var(--fluent-text-secondary);
}

/* Dark mode styles */
[data-theme='dark'] .timeline-content {
  background: rgba(255, 255, 255, 0.1);
}

[data-theme='dark'] .close-btn:hover {
  background-color: rgba(255, 255, 255, 0.1);
}
</style>