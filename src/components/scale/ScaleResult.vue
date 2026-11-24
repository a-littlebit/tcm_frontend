<template>
  <div>
    <div class="summary">
      <span class="score">{{ scale.scores.total }}</span>
      <span class="unit">分</span>
      <span class="at">{{ shortDate(scale.filled_at) }}</span>
    </div>
    <el-table :data="domainRows" size="small">
      <el-table-column prop="title" label="领域" />
      <el-table-column prop="score" label="得分" />
    </el-table>
    <el-table :data="factorRows" size="small" style="margin-top: 12px">
      <el-table-column prop="key" label="因子" />
      <el-table-column prop="title" label="说明" />
      <el-table-column prop="score" label="得分" />
    </el-table>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({ scale: { type: Object, required: true } })

const titles = {
  physiological: '生理领域', independence: '独立领域',
  psychological: '心理领域', environmental: '环境领域', subjective: '生存质量自评'
}
const factorTitles = {
  F1: '精力与劳倦', F2: '疼痛与不适', F3: '消化功能', F4: '大便状况',
  F5: '日常活动能力', F6: '情绪状态', F7: '社会关系', F8: '医疗相关', F9: '生存质量自评'
}
const domainRows = computed(() =>
  Object.entries(props.scale.scores.domains || {}).map(
    ([key, score]) => ({ title: titles[key] || key, score })
  )
)
const factorRows = computed(() =>
  Object.entries(props.scale.scores.factors || {}).map(
    ([key, score]) => ({ key, title: factorTitles[key] || '', score })
  )
)
const shortDate = (value) => String(value || '').slice(0, 10)
</script>

<style scoped>
.summary { display: flex; align-items: baseline; gap: 6px; margin-bottom: 12px; }
.score { font-size: 30px; font-weight: 600; color: var(--brand); }
.unit, .at { font-size: 12px; color: var(--muted); }
</style>
