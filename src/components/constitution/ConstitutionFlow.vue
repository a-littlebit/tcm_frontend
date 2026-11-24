<template>
  <div>
    <div v-if="store.result" class="result">
      <el-tag type="success">自检完成</el-tag>
      <h2>{{ advice.title }}</h2>
      <p class="principle">{{ advice.principle }}</p>
      <div class="advice-sections">
        <details class="advice-section">
          <summary>食疗建议</summary>
          <ul><li v-for="(item, i) in advice.diet" :key="i">{{ item }}</li></ul>
        </details>
        <details class="advice-section">
          <summary>理疗与运动</summary>
          <ul><li v-for="(item, i) in advice.physio" :key="i">{{ item }}</li></ul>
        </details>
        <details class="advice-section">
          <summary>生活禁忌</summary>
          <ul><li v-for="(item, i) in advice.taboo" :key="i">{{ item }}</li></ul>
        </details>
      </div>
      <el-button size="small" style="margin-top: 12px" @click="restart">重新自检</el-button>
    </div>

    <div v-else-if="store.step" class="question">
      <div class="progress">
        <span>第 {{ store.order.length + 1 }} 题</span>
        <el-tag size="small">{{ stepLabel }}</el-tag>
      </div>
      <h3>{{ store.step.question.title }}</h3>
        <el-radio-group
          :model-value="store.answers[store.step.question.key]"
          @change="choose"
        >
          <el-radio
            v-for="option in store.step.question.options"
            :key="option.value"
            :value="option.value"
          >{{ option.label }}</el-radio>
        </el-radio-group>
      <div class="nav">
        <el-button size="small" :disabled="!store.order.length" @click="back">
          ← 上一题
        </el-button>
      </div>
    </div>

    <div v-else>
      <p class="muted">约一分钟，13 道核心题按答案跳题，无需全部作答。</p>
      <el-button type="primary" @click="start">开始自检</el-button>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { useConstitutionStore } from '@/stores/constitution'
import { adviceFor } from '@/lib/constitution/advice'

const props = defineProps({ patientId: { type: String, required: true } })
const store = useConstitutionStore()

const stepLabels = {
  basic: '基础信息', core: '核心症状', accompany: '伴随症状', supplement: '快速补充'
}
const stepLabel = computed(() => stepLabels[store.step?.step] || '')
const advice = computed(() => adviceFor(store.result?.advice_key))

async function start() {
  try {
    await store.advance(props.patientId, null, undefined)
  } catch (error) {
    ElMessage.error(error.message)
  }
}

async function choose(value) {
  try {
    await store.advance(props.patientId, store.step.question.key, value)
  } catch (error) {
    ElMessage.error(error.message)
  }
}

async function back() {
  if (!store.back()) return
  try {
    await store.advance(props.patientId, null, undefined)
  } catch (error) {
    ElMessage.error(error.message)
  }
}

function restart() {
  store.reset()
  start()
}

onMounted(() => store.loadHistory(props.patientId).catch(() => {}))
</script>

<style scoped>
.advice-sections { margin: 12px 0; }
.advice-section {
  border: 1px solid var(--line);
  border-radius: 8px;
  background: var(--panel);
  margin-bottom: 8px;
  overflow: hidden;
}
.advice-section summary {
  padding: 10px 14px;
  cursor: pointer;
  font-size: 13px;
  font-weight: 500;
  color: var(--text);
  list-style: none;
  display: flex;
  align-items: center;
  gap: 8px;
  user-select: none;
}
.advice-section summary::-webkit-details-marker { display: none; }
.advice-section summary::before {
  content: 'B6';
  color: var(--brand);
  font-size: 11px;
  transition: transform .15s ease;
}
.advice-section[open] summary::before { transform: rotate(90deg); }
.advice-section summary:hover { background: #f7faf4; }
.advice-section ul { margin: 0; padding: 0 16px 12px 34px; }
.result h2 { font-size: 17px; margin: 12px 0; }
.principle { font-size: 13px; color: var(--muted); line-height: 1.7; }
li { font-size: 13px; color: var(--text); line-height: 1.8; }
.progress { display: flex; gap: 10px; align-items: center; font-size: 12px; color: var(--muted); }
.question h3 { font-size: 15px; margin: 14px 0; }
.nav { margin-top: 16px; }
.muted { color: var(--muted); font-size: 13px; }
</style>
