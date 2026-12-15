<template>
  <div class="min-h-screen flex flex-col m365-page">
    <SiteHeader />

    <!-- Editorial Overview Hero -->
    <section class="max-w-6xl w-full mx-auto px-4 sm:px-6 pt-12 sm:pt-16 pb-10 space-y-5">
      <p class="text-[11px] font-semibold tracking-[0.14em] uppercase text-[var(--m365-ink-muted)] m-0">
        PROJECT OVERVIEW
      </p>
      <h1
        class="text-3xl sm:text-5xl font-medium tracking-[-0.025em] leading-[1.15] text-[var(--m365-heading)] m-0 max-w-3xl"
      >
        工程级地铁配线与<br class="hidden sm:inline" />全周期建设进度引擎
      </h1>
      <p class="text-sm sm:text-[17px] leading-[1.65] text-[var(--m365-ink-secondary)] max-w-2xl m-0">
        本项目专为城市轨道交通配线研究与施工进度追踪打造，以 45° 拓扑编译引擎清晰还原正线、渡线、折返线与车辆段关系，并提供多城市协同审校与细粒度权限管理体系。
      </p>

      <div class="pt-2 flex flex-wrap items-center gap-3">
        <router-link
          to="/map/tianjin/line1"
          class="m365-btn-primary rounded-lg px-6 py-2.5 text-sm no-underline inline-flex items-center gap-2"
        >
          <span>进入配线画布</span>
          <ChevronRight class="w-4 h-4" />
        </router-link>
        <router-link
          to="/account"
          class="m365-btn-outline rounded-lg px-5 py-2.5 text-sm no-underline"
        >
          账号登录与权限管理
        </router-link>
      </div>
    </section>

    <!-- HOW IT WORKS: Vertical Accordion + 45° Schematic Visual Stage -->
    <section class="max-w-6xl w-full mx-auto px-4 sm:px-6 py-10 sm:py-16">
      <p class="text-[11px] font-semibold tracking-[0.14em] uppercase text-[var(--m365-ink-muted)] m-0">
        HOW IT WORKS
      </p>
      <h2
        class="text-2xl sm:text-[38px] font-medium tracking-[-0.02em] leading-[1.16] text-[var(--m365-heading)] mt-3 mb-0"
      >
        一套引擎，完整洞察配线与进度
      </h2>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center mt-8 sm:mt-12">
        <!-- Left 5 cols: Interactive M365 Left-Bar Accordion -->
        <div class="lg:col-span-5 divide-y divide-[var(--m365-hairline)]">
          <div
            v-for="(item, idx) in capabilityItems"
            :key="item.title"
            class="relative py-5 transition-all"
            :class="activeFeatureIdx === idx ? 'pl-5' : 'pl-0'"
          >
            <span
              v-if="activeFeatureIdx === idx"
              class="absolute left-0 top-5 bottom-5 w-[2.5px] rounded-full bg-[var(--m365-ink)]"
              aria-hidden="true"
            />
            <button
              type="button"
              :aria-expanded="activeFeatureIdx === idx"
              class="w-full flex items-center justify-between gap-4 text-left bg-transparent border-0 p-0 cursor-pointer text-[var(--m365-heading)]"
              @click="activeFeatureIdx = idx"
            >
              <span class="text-base sm:text-lg font-semibold tracking-tight">
                {{ item.title }}
              </span>
              <ChevronUp
                v-if="activeFeatureIdx === idx"
                class="w-4 h-4 shrink-0 text-[var(--m365-ink-secondary)]"
              />
              <ChevronDown
                v-else
                class="w-4 h-4 shrink-0 text-[var(--m365-ink-secondary)]"
              />
            </button>
            <p
              v-if="activeFeatureIdx === idx"
              class="mt-3 mb-0 text-sm leading-relaxed text-[var(--m365-ink-secondary)]"
            >
              {{ item.description }}
            </p>
          </div>
        </div>

        <!-- Right 7 cols: Spacious Soft-Tinted Visual Stage -->
        <div class="lg:col-span-7">
          <div
            class="rounded-3xl bg-[var(--m365-stage-bg)] border border-[var(--m365-card-border)] p-5 sm:p-8 space-y-5"
          >
            <div class="flex items-center justify-between gap-2 text-xs text-[var(--m365-ink-muted)]">
              <span class="font-medium text-[var(--m365-heading)]">
                {{ capabilityItems[activeFeatureIdx].stageCaption }}
              </span>
              <span class="tabular-nums">45° Schematic Engine</span>
            </div>

            <div class="fluent-schematic-canvas rounded-2xl border border-[var(--m365-card-border)] p-3 sm:p-5">
              <svg
                class="w-full h-auto block"
                viewBox="0 0 520 264"
                role="img"
                aria-label="45度地铁配线示意图"
              >
                <g
                  stroke="var(--fluent-accent)"
                  stroke-width="3.5"
                  fill="none"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  :opacity="activeFeatureIdx === 1 ? 0.5 : 1"
                >
                  <line x1="24" y1="98" x2="376" y2="98" />
                  <line x1="24" y1="136" x2="376" y2="136" />

                  <line
                    x1="122"
                    y1="98"
                    x2="160"
                    y2="136"
                    :stroke-width="activeFeatureIdx === 0 ? 4.5 : 3.5"
                  />
                  <line
                    x1="122"
                    y1="136"
                    x2="160"
                    y2="98"
                    :stroke-width="activeFeatureIdx === 0 ? 4.5 : 3.5"
                  />

                  <polyline points="236,98 255,117 316,117 335,98" />
                  <polyline points="236,136 255,117" />
                  <line x1="316" y1="117" x2="335" y2="136" />

                  <polyline points="200,136 244,180 326,180" />
                  <polyline points="224,136 254,166 326,166" stroke-opacity="0.7" />
                </g>

                <g
                  stroke="var(--fluent-status-warn)"
                  :stroke-width="activeFeatureIdx === 1 ? 4.5 : 3.2"
                  fill="none"
                  stroke-linecap="round"
                  stroke-dasharray="8 6"
                >
                  <line x1="376" y1="98" x2="478" y2="98" />
                  <line x1="376" y1="136" x2="478" y2="136" />
                </g>

                <line
                  x1="316"
                  y1="111"
                  x2="316"
                  y2="123"
                  stroke="var(--m365-heading)"
                  stroke-width="2.2"
                  stroke-linecap="round"
                />

                <g>
                  <rect
                    x="328"
                    y="157"
                    width="82"
                    height="32"
                    rx="7"
                    fill="var(--fluent-depot-bg)"
                    stroke="var(--fluent-depot-border)"
                    stroke-width="1.5"
                  />
                  <text
                    x="369"
                    y="177"
                    text-anchor="middle"
                    font-size="11.5"
                    font-weight="600"
                    fill="var(--m365-heading)"
                  >
                    车辆段
                  </text>
                </g>

                <g>
                  <circle
                    v-if="activeFeatureIdx === 2"
                    cx="200"
                    cy="117"
                    r="17"
                    fill="none"
                    stroke="var(--fluent-accent)"
                    stroke-width="1.8"
                    class="selection-pulse"
                  />
                  <circle
                    cx="72"
                    cy="117"
                    r="9"
                    fill="var(--m365-surface)"
                    stroke="var(--fluent-accent)"
                    stroke-width="3.2"
                  />
                  <circle cx="72" cy="117" r="3.2" fill="var(--fluent-accent)" />

                  <circle
                    cx="200"
                    cy="117"
                    r="8"
                    fill="var(--m365-surface)"
                    stroke="var(--fluent-accent)"
                    stroke-width="3.2"
                  />

                  <circle
                    cx="376"
                    cy="117"
                    r="8"
                    fill="var(--m365-surface)"
                    stroke="var(--fluent-accent)"
                    stroke-width="3.2"
                  />

                  <circle
                    cx="478"
                    cy="117"
                    r="8"
                    fill="var(--fluent-schematic-bg)"
                    stroke="var(--fluent-status-warn)"
                    stroke-width="2.8"
                    stroke-dasharray="3 2"
                  />
                </g>

                <g v-if="activeFeatureIdx === 2">
                  <rect
                    x="130"
                    y="20"
                    width="140"
                    height="42"
                    rx="8"
                    fill="var(--m365-surface)"
                    stroke="var(--m365-card-border-hover)"
                    stroke-width="1"
                  />
                  <text x="200" y="38" text-anchor="middle" font-size="11" font-weight="600" fill="var(--m365-heading)">
                    接驳站 · 已开通运营
                  </text>
                  <text x="200" y="53" text-anchor="middle" font-size="10" fill="var(--m365-ink-muted)">
                    含双向车辆段出入线
                  </text>
                </g>

                <g v-if="activeFeatureIdx === 3">
                  <rect
                    x="278"
                    y="18"
                    width="208"
                    height="42"
                    rx="8"
                    fill="var(--m365-surface)"
                    stroke="var(--m365-card-border-hover)"
                    stroke-width="1"
                  />
                  <text x="382" y="36" text-anchor="middle" font-size="11" font-weight="600" fill="var(--m365-heading)">
                    节点审校已同步 · 来源可溯
                  </text>
                  <text x="382" y="51" text-anchor="middle" font-size="10" fill="var(--m365-ink-muted)">
                    附官方公示 / 权威百科出处
                  </text>
                </g>

                <g font-size="11" fill="var(--m365-ink-secondary)">
                  <text x="24" y="80">上行正线</text>
                  <text x="141" y="80" text-anchor="middle">交叉渡线</text>
                  <text x="200" y="80" text-anchor="middle">接驳站</text>
                  <text x="285" y="80" text-anchor="middle">折返停车线</text>
                  <text x="427" y="80" text-anchor="middle" fill="var(--fluent-status-warn)">在建延伸段</text>
                  <text x="72" y="158" text-anchor="middle" font-weight="600" fill="var(--m365-heading)">
                    换乘枢纽站
                  </text>
                  <text x="478" y="158" text-anchor="middle">在建新站</text>
                </g>
              </svg>
            </div>

            <div class="flex flex-wrap items-center justify-between gap-3 text-xs">
              <div class="flex items-center gap-4 text-[var(--m365-ink-muted)]">
                <span class="inline-flex items-center gap-1.5">
                  <span class="w-2 h-2 rounded-full bg-[var(--fluent-accent)]" />
                  <span>已运营</span>
                </span>
                <span class="inline-flex items-center gap-1.5">
                  <span class="w-2 h-2 rounded-full bg-[var(--fluent-status-warn)]" />
                  <span>在建中</span>
                </span>
                <span class="inline-flex items-center gap-1.5">
                  <span class="w-3 h-0.5 bg-[var(--m365-heading)]" />
                  <span>渡线 / 折返 / 车辆段</span>
                </span>
              </div>

              <router-link
                to="/map/tianjin/line1"
                class="inline-flex items-center gap-1.5 font-medium text-[var(--m365-heading)] no-underline hover:underline"
              >
                <span>打开完整配线画布</span>
                <ChevronRight class="w-3.5 h-3.5" />
              </router-link>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Architecture & Governance Highlights (Full-Bleed Pastel Wash) -->
    <section class="m365-pastel-wash py-16 sm:py-24">
      <div class="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
        <div>
          <p class="text-[11px] font-semibold tracking-[0.14em] uppercase text-[var(--m365-ink-muted)] m-0">
            ARCHITECTURE &amp; GOVERNANCE
          </p>
          <h2
            class="text-2xl sm:text-[38px] font-medium tracking-[-0.02em] leading-[1.16] text-[var(--m365-heading)] mt-3 mb-0"
          >
            工程精度与多城市协同体系
          </h2>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-5">
          <article class="m365-card rounded-3xl p-6 space-y-3">
            <div class="w-10 h-10 rounded-xl bg-[var(--fluent-accent-subtle)] text-[var(--fluent-accent)] flex items-center justify-center">
              <GitBranch class="w-5 h-5" />
            </div>
            <h3 class="text-lg font-semibold text-[var(--m365-heading)] m-0">45° 拓扑编译引擎</h3>
            <p class="text-sm leading-relaxed text-[var(--m365-ink-secondary)] m-0">
              共享布局编译器严格区分行车方向（上/下行）、图面股道槽位与地理朝向，准确表达交叉渡线、双停车折返线、存车引出线与联络线。
            </p>
          </article>

          <article class="m365-card rounded-3xl p-6 space-y-3">
            <div class="w-10 h-10 rounded-xl bg-[var(--fluent-accent-subtle)] text-[var(--fluent-accent)] flex items-center justify-center">
              <Layers class="w-5 h-5" />
            </div>
            <h3 class="text-lg font-semibold text-[var(--m365-heading)] m-0">全周期建设状态编码</h3>
            <p class="text-sm leading-relaxed text-[var(--m365-ink-secondary)] m-0">
              覆盖规划、环评、前期、土建、盾构、封顶、铺轨、电通、冷热滑、试运行至开通运营全过程，并支持导出高清 PNG 与矢量 SVG 图纸。
            </p>
          </article>

          <article class="m365-card rounded-3xl p-6 space-y-3">
            <div class="w-10 h-10 rounded-xl bg-[var(--fluent-accent-subtle)] text-[var(--fluent-accent)] flex items-center justify-center">
              <ShieldCheck class="w-5 h-5" />
            </div>
            <h3 class="text-lg font-semibold text-[var(--m365-heading)] m-0">多城市分级权限控制</h3>
            <p class="text-sm leading-relaxed text-[var(--m365-ink-secondary)] m-0">
              内置超级管理员、城市负责人、线路编辑员、投稿审核员与只读审计员五级角色，支持按城市或单条线路精确隔离权限并记录安全审计日志。
            </p>
          </article>
        </div>
      </div>
    </section>

    <SiteFooter />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { ChevronDown, ChevronRight, ChevronUp, GitBranch, Layers, ShieldCheck } from 'lucide-vue-next';
import SiteHeader from '../components/layout/SiteHeader.vue';
import SiteFooter from '../components/layout/SiteFooter.vue';

const activeFeatureIdx = ref(0);

const capabilityItems = [
  {
    title: '45° 工程级配线拓扑',
    description:
      '精确绘制上下行正线、单/交叉渡线、折返停车线与车辆段出入线，清晰还原轨行区真实连接关系与方向逻辑。',
    stageCaption: '渡线、折返线与车辆段接驳拓扑',
  },
  {
    title: '全周期施工进度可视化',
    description:
      '从土建、盾构、铺轨到开通运营，以清晰语义色与虚实线型呈现每座车站与区间的实时进展。',
    stageCaption: '运营区间与在建延伸段进度对比',
  },
  {
    title: '多城市线路无级缩放检视',
    description:
      '支持自由平移缩放、小地图快速定位及点击检视设施备注，桌面与移动端横竖屏体验始终一致。',
    stageCaption: '交互式站点与设施信息检视',
  },
  {
    title: '可溯源的动态与社区共创',
    description:
      '重要工程节点均附权威资料出处，支持社区提交最新建设进展并经对应城市管理员审校后同步发布。',
    stageCaption: '工程里程碑与审核发布链路',
  },
];
</script>
