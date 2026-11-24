<template>
  <div class="dashboard">
    <header class="head">
      <el-button link @click="$router.push({ name: 'review' })">← 疗效回溯</el-button>
      <div class="who">
        <strong>{{ timeline?.patient?.name || '患者' }}</strong>
        <span class="meta">
          {{ timeline?.patient?.gender || '—' }} · {{ timeline?.patient?.age ?? '—' }} 岁
        </span>
        <el-button size="small" @click="openPatient">打开患者档案</el-button>
      </div>
      <p class="hint">只读分析视图 · 共 {{ visits.length }} 次就诊</p>
    </header>

    <div v-if="review.loading" class="muted">加载中…</div>
    <template v-else-if="timeline">
      <div v-if="review.error" class="error">{{ review.error }}</div>

      <!-- 概览数字 -->
      <div class="stats">
        <div class="stat">
          <span class="label">就诊次数</span>
          <span class="value">{{ visits.length }}</span>
        </div>
        <div class="stat">
          <span class="label">最近量表分</span>
          <span class="value">{{ latestScale ?? '—' }}</span>
          <span v-if="scaleDelta !== null" class="delta" :class="scaleDelta > 0 ? 'up' : 'down'">
            {{ scaleDelta > 0 ? '+' : '' }}{{ scaleDelta }}
          </span>
        </div>
        <div class="stat">
          <span class="label">最近脉象</span>
          <span class="value">{{ latestPulse || '—' }}</span>
        </div>
        <div class="stat">
          <span class="label">最近体质</span>
          <span class="value small">{{ constitutionText }}</span>
        </div>
      </div>

      <!-- 趋势：回溯页的主体，图比患者页大 -->
      <section class="section">
        <h2>疗效趋势</h2>
        <div class="charts">
          <div class="chart">
            <div class="chart-title">量表总分</div>
            <TrendChart title="量表总分" :values="scaleValues" :last="scaleLast" />
          </div>
          <div class="chart">
            <div class="chart-title">脉象（按名称序号）</div>
            <TrendChart title="脉象" :values="pulseValues" :last="pulseLast" />
          </div>
          <div class="chart">
            <div class="chart-title">舌象原子变化数</div>
            <TrendChart title="舌象" :values="tongueValues" :last="tongueLast" />
          </div>
        </div>
        <p v-if="!scaleValues.length && !pulseValues.length && !tongueValues.length" class="muted">
          还没有足够的就诊数据形成趋势。
        </p>
      </section>

      <!-- 就诊对比表：与患者页的就诊卡片列表区分开 -->
      <section class="section">
        <h2>就诊对比</h2>
        <VisitCompareTable
          :visits="visits"
          :tongue-diffs="tongueDiffs"
          @select="openAdvice"
        />
        <p v-if="!visits.length" class="muted">还没有就诊记录。</p>
        <p v-if="timeline.truncated" class="warn">
          仅显示最近 200 次就诊，趋势覆盖同一区间。
        </p>
      </section>

      <section class="section">
        <h2>体质自检记录</h2>
        <p v-if="!timeline.constitution.latest" class="muted">还没有体质自检结果。</p>
        <div v-else class="constitution-row">
          <el-tag>{{ timeline.constitution.latest.conclusion }}</el-tag>
          <span v-if="timeline.constitution.latest.subtype">
            {{ timeline.constitution.latest.subtype }}
          </span>
          <span class="meta">{{ short(timeline.constitution.latest.assessed_at) }}</span>
          <span class="meta">共 {{ timeline.constitution.count }} 次自检</span>
        </div>
      </section>
    </template>

    <el-drawer
      v-model="adviceOpen"
      :title="`调方建议 · ${selectedVisit?.title || ''}`"
      size="560px"
    >
      <AdvicePanel v-if="selectedVisit" :session-id="selectedVisit.session_id" />
    </el-drawer>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import TrendChart from '@/components/review/TrendChart.vue'
import VisitCompareTable from '@/components/review/VisitCompareTable.vue'
import AdvicePanel from '@/components/review/AdvicePanel.vue'
import { pulseIndex } from '@/lib/review/chart'
import { useReviewStore } from '@/stores/review'

const route = useRoute()
const router = useRouter()
const review = useReviewStore()
const patientId = computed(() => route.params.id)

const adviceOpen = ref(false)
const selectedVisit = ref(null)

const timeline = computed(() => review.timeline)
const visits = computed(() => timeline.value?.visits || [])

// trends 是时间正序；visits 是最近在上。用户看趋势要按时间顺序。
const scaleValues = computed(() =>
  (timeline.value?.trends.scale || []).map((item) => item.total)
)
const pulseValues = computed(() =>
  (timeline.value?.trends.pulse || [])
    .map((item) => pulseIndex(item.summary))
    .filter((v) => v >= 0)
)
const tongueValues = computed(() =>
  (timeline.value?.trends.tongue || []).map(
    (item) => item.added.length + item.removed.length
  )
)

const latestScale = computed(() => scaleValues.value.at(-1) ?? null)
const scaleDelta = computed(() => {
  if (scaleValues.value.length < 2) return null
  return scaleValues.value.at(-1) - scaleValues.value.at(-2)
})
const latestPulse = computed(() =>
  timeline.value?.trends.pulse.at(-1)?.summary || ''
)
const constitutionText = computed(() =>
  timeline.value?.constitution.latest?.conclusion || '—'
)

const scaleLast = computed(() =>
  latestScale.value === null ? '无数据' : `${latestScale.value} 分`
)
const pulseLast = computed(() => latestPulse.value || '无数据')
const tongueLast = computed(() =>
  tongueValues.value.length ? `${tongueValues.value.at(-1)} 项变化` : '无数据'
)

// 后端 trends.tongue 与 visits 的对齐：trends 是正序且跳过无舌象就诊，
// 按 session_id 无法直接对应，所以这里只做「第 N 次有舌象的就诊」的顺序对齐，
// diff 内容仍完全来自后端，前端不重算。
const tongueDiffs = computed(() => {
  const result = {}
  const tongueVisits = [...visits.value]
    .reverse()
    .filter((v) => v.tongue_atoms?.length)
  const diffs = timeline.value?.trends.tongue || []
  tongueVisits.forEach((visit, index) => {
    if (diffs[index]) result[visit.session_id] = diffs[index]
  })
  return result
})

const short = (value) => String(value || '').slice(0, 10)

function openPatient() {
  router.push({
    name: 'patient-detail',
    params: { id: patientId.value },
    query: { tab: 'timeline' }
  })
}

function openAdvice(visit) {
  selectedVisit.value = visit
  adviceOpen.value = true
}

onMounted(() => review.load(patientId.value).catch(() => {}))
</script>

<style scoped>
.dashboard { flex: 1; padding: 16px 24px; overflow-y: auto; min-width: 0; }
.head { margin-bottom: 16px; }
.who { display: flex; align-items: baseline; gap: 12px; margin-top: 6px; }
.who strong { font-size: 18px; }
.meta { font-size: 12px; color: var(--muted); }
.hint { font-size: 12px; color: var(--muted); margin: 4px 0 0; }
.stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 20px; }
.stat {
  background: var(--panel); border: 1px solid var(--line);
  border-radius: 10px; padding: 12px 14px;
  display: flex; flex-direction: column; gap: 4px;
}
.stat .label { font-size: 12px; color: var(--muted); }
.stat .value { font-size: 24px; font-weight: 600; color: var(--brand); }
.stat .value.small { font-size: 14px; }
.delta { font-size: 12px; }
.delta.up { color: #2e7d32; }
.delta.down { color: #b3261e; }
.section { margin-top: 22px; }
.section h2 { font-size: 14px; margin: 0 0 10px; }
.charts { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
.chart {
  background: var(--panel); border: 1px solid var(--line);
  border-radius: 10px; padding: 12px 14px;
}
.chart-title { font-size: 12px; color: var(--muted); margin-bottom: 6px; }
.chart :deep(svg) { height: 110px; }
.constitution-row { display: flex; gap: 12px; align-items: center; font-size: 13px; }
.muted { color: var(--muted); font-size: 13px; }
.error { color: var(--warn); margin-bottom: 12px; }
.warn { color: var(--warn); font-size: 12px; }
</style>
