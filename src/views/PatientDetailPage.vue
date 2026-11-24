<template>
  <div class="page">
    <header class="head">
      <el-button link @click="$router.push({ name: 'patients' })">← 患者</el-button>
      <div class="title">
        <strong>{{ patient?.name || '患者' }}</strong>
        <span class="meta">{{ patient?.gender || '—' }} · {{ patient?.age ?? '—' }} 岁</span>
        <span v-if="patient?.phone" class="meta">{{ patient.phone }}</span>
        <el-button size="small" @click="drawer = true">编辑资料</el-button>
      </div>
      <div class="history">
        <span v-if="patient?.past_history">既往：{{ patient.past_history }}</span>
        <span v-if="patient?.allergy">过敏：{{ patient.allergy }}</span>
      </div>
    </header>

    <el-tabs v-model="tab" @tab-change="onTab">
      <el-tab-pane label="时间轴" name="timeline">
        <div v-if="review.loading" class="muted">加载中…</div>
        <template v-else-if="review.timeline">
          <div class="timeline-layout">
            <section class="visits">
              <TimelineCard
                v-for="visit in review.timeline.visits"
                :key="visit.session_id"
                :visit="visit"
                @continue="openVisit"
                @emr="openEmr"
                @advice="openAdvice"
              />
              <el-empty v-if="!review.timeline.visits.length" description="还没有就诊" />
              <el-button type="primary" size="small" @click="startVisit">+ 新建就诊</el-button>
            </section>
            <aside class="trends">
              <TrendChart title="量表总分" :values="scaleValues" :last="scaleLast" />
              <TrendChart title="脉象" :values="pulseValues" :last="pulseLast" />
              <TrendChart title="舌象原子数" :values="tongueValues" :last="tongueLast" />
              <div class="constitution" v-if="review.timeline.constitution.latest">
                体质：{{ review.timeline.constitution.latest.conclusion }}
              </div>
            </aside>
          </div>
        </template>
      </el-tab-pane>
      <el-tab-pane label="体质" name="constitution">
        <ConstitutionFlow v-if="patientId" :patient-id="patientId" />
        <div v-if="constitution.history.length" class="history-list">
          <h4>历次自检</h4>
          <div v-for="row in constitution.history" :key="row.id" class="row">
            <span>{{ short(row.assessed_at) }}</span>
            <span>{{ row.conclusion }} {{ row.subtype }}</span>
            <span>{{ row.total_score }} 分</span>
          </div>
        </div>
      </el-tab-pane>
      <el-tab-pane label="量表" name="scale">
        <div v-if="scaleLoading" class="muted">加载中…</div>
        <div v-else-if="!scaleVisible">
          <ScaleForm :initial="null" @submit="submitScale" />
        </div>
        <div v-else>
          <ScaleResult :scale="currentScale.scale" />
          <el-button
            size="small"
            style="margin-top: 12px"
            @click="scaleVisible = false"
          >重新填写</el-button>
        </div>
      </el-tab-pane>
      <el-tab-pane label="脉象" name="pulse">
        <PulseRecordTable
          v-if="patientId && tab === 'pulse'"
          :patient-id="patientId"
        />
      </el-tab-pane>
    </el-tabs>

    <el-drawer
      v-model="adviceOpen"
      :title="`调方建议 · ${adviceVisit?.title || ''}`"
      size="560px"
    >
      <AdvicePanel v-if="adviceVisit" :session-id="adviceVisit.session_id" />
    </el-drawer>

    <el-drawer v-model="drawer" title="编辑患者资料" size="420px">
      <el-form :model="form" label-width="80px">
        <el-form-item label="姓名"><el-input v-model="form.name" /></el-form-item>
        <el-form-item label="电话"><el-input v-model="form.phone" /></el-form-item>
        <el-form-item label="既往史"><el-input v-model="form.past_history" type="textarea" /></el-form-item>
        <el-form-item label="过敏史"><el-input v-model="form.allergy" type="textarea" /></el-form-item>
        <el-form-item><el-button type="primary" @click="savePatient">保存</el-button></el-form-item>
      </el-form>
    </el-drawer>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import TimelineCard from '@/components/review/TimelineCard.vue'
import TrendChart from '@/components/review/TrendChart.vue'
import { pulseIndex } from '@/lib/review/chart'
import { usePatientsStore } from '@/stores/patients'
import { useReviewStore } from '@/stores/review'
import { useSessionsStore } from '@/stores/sessions'
import ScaleForm from '@/components/scale/ScaleForm.vue'
import ScaleResult from '@/components/scale/ScaleResult.vue'
import { getScale, submitScale as postScale } from '@/api/scales'
import ConstitutionFlow from '@/components/constitution/ConstitutionFlow.vue'
import PulseRecordTable from '@/components/review/PulseRecordTable.vue'
import AdvicePanel from '@/components/review/AdvicePanel.vue'
import { useConstitutionStore } from '@/stores/constitution'

const route = useRoute()
const router = useRouter()
const patients = usePatientsStore()
const review = useReviewStore()
const sessions = useSessionsStore()

const tab = ref(route.query.tab || 'timeline')
const patientId = computed(() => route.params.id)
const patient = computed(() => patients.current)
const drawer = ref(false)
const adviceOpen = ref(false)
const adviceVisit = ref(null)
const form = reactive({ name: '', phone: '', past_history: '', allergy: '' })

const scaleVisible = ref(false)
const scaleLoading = ref(false)
const currentScale = ref(null)
const constitution = useConstitutionStore()

const scaleValues = computed(() =>
  (review.timeline?.trends.scale || []).map((item) => item.total)
)
const scaleLast = computed(() =>
  scaleValues.value.length ? `${scaleValues.value.at(-1)} 分` : '无数据'
)
const pulseValues = computed(() =>
  (review.timeline?.trends.pulse || [])
    .map((item) => pulseIndex(item.summary))
    .filter((v) => v >= 0)
)
const pulseLast = computed(() =>
  review.timeline?.trends.pulse.at(-1)?.summary || '无数据'
)
const tongueValues = computed(() =>
  (review.timeline?.trends.tongue || []).map(
    (item) => item.added.length + item.removed.length
  )
)
const tongueLast = computed(() =>
  tongueValues.value.length ? `${tongueValues.value.at(-1)} 项变化` : '无数据'
)

async function load() {
  try {
    await patients.open(patientId.value)
    await review.load(patientId.value)
    if (patients.current) {
      Object.assign(form, {
        name: patients.current.name || '',
        phone: patients.current.phone || '',
        past_history: patients.current.past_history || '',
        allergy: patients.current.allergy || ''
      })
    }
  } catch (error) {
    ElMessage.error(error.message)
  }
}

function onTab() {
  if (tab.value === 'timeline') review.load(patientId.value).catch(() => {})
  if (tab.value === 'scale') loadScale()
  if (tab.value === 'constitution') {
    constitution.loadHistory(patientId.value).catch(() => {})
  }
}

async function loadScale() {
  // 量表挂就诊：患者详情只展示「最近一次就诊」的那份
  const latest = review.timeline?.visits?.[0]
  if (!latest) { scaleVisible.value = false; return }
  scaleLoading.value = true
  try {
    currentScale.value = await getScale(latest.session_id)
    scaleVisible.value = Boolean(currentScale.value.scale)
  } catch (error) {
    ElMessage.error(error.message)
  } finally {
    scaleLoading.value = false
  }
}

async function submitScale(answers) {
  const latest = review.timeline?.visits?.[0]
  if (!latest) return
  try {
    currentScale.value = await postScale(latest.session_id, answers)
    scaleVisible.value = true
    await review.load(patientId.value)
  } catch (error) {
    ElMessage.error(error.message)
  }
}

async function savePatient() {
  try {
    await patients.patch(patientId.value, { ...form })
    drawer.value = false
    await load()
  } catch (error) {
    ElMessage.error(error.message)
  }
}

async function startVisit() {
  try {
    const id = await sessions.create({ title: '本次就诊', patient_id: patientId.value })
    router.push({ name: 'visit', params: { id: patientId.value, sid: id } })
  } catch (error) {
    ElMessage.error(error.message)
  }
}

function openVisit(visit) {
  router.push({
    name: 'visit',
    params: { id: patientId.value, sid: visit.session_id }
  })
}

function openEmr(visit) {
  router.push({
    name: 'visit',
    params: { id: patientId.value, sid: visit.session_id },
    query: { tab: 'emr' }
  })
}

function openAdvice(visit) {
  adviceVisit.value = visit
  adviceOpen.value = true
}

const short = (value) => String(value || '').slice(0, 10)

onMounted(load)
</script>

<style scoped>
.page { flex: 1; padding: 16px 20px; overflow-y: auto; min-width: 0; }
.head { margin-bottom: 12px; }
.title { display: flex; align-items: baseline; gap: 10px; margin-top: 6px; }
.title strong { font-size: 18px; }
.meta { font-size: 12px; color: var(--muted); }
.history { display: flex; gap: 12px; font-size: 12px; color: var(--muted); margin-top: 4px; }
.timeline-layout { display: flex; gap: 20px; }
.visits { flex: 1; min-width: 0; }
.trends { width: 260px; display: flex; flex-direction: column; gap: 10px; }
.constitution { font-size: 12px; color: var(--muted); }
.muted { color: var(--muted); font-size: 13px; }
.history-list { margin-top: 20px; }
.history-list h4 { font-size: 13px; color: var(--muted); }
.history-list .row { display: flex; gap: 14px; font-size: 12px; padding: 4px 0; }
</style>
