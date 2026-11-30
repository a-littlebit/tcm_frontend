<template>
  <div>
    <div class="filters">
      <el-date-picker v-model="range" type="daterange" size="small" />
      <el-button size="small" @click="load">查询</el-button>
    </div>
    <el-table :data="records" size="small" @row-click="open">
      <el-table-column label="日期" width="120">
        <template #default="{ row }">{{ short(row.taken_at) }}</template>
      </el-table-column>
      <el-table-column prop="summary" label="脉名" width="90" />
      <el-table-column prop="heartrate" label="心率" width="90" />
      <el-table-column label="寸关尺（左）">
        <template #default="{ row }">{{ handSummary(row.hand_left) }}</template>
      </el-table-column>
      <el-table-column label="原子">
        <template #default="{ row }">
          {{ atomText(row.atom_ids) || '平' }}
        </template>
      </el-table-column>
    </el-table>
    <el-empty v-if="!records.length" description="还没有脉象记录" />

    <el-drawer v-model="detailOpen" title="脉象报告详情" size="560px">
      <template v-if="current">
        <h3>{{ current.summary || '平' }} · {{ current.heartrate || '—' }} 次/分</h3>
        <el-descriptions :column="1" border size="small">
          <el-descriptions-item label="左手">
            {{ handFull(current.hand_left) }}
          </el-descriptions-item>
          <el-descriptions-item label="右手">
            {{ handFull(current.hand_right) }}
          </el-descriptions-item>
          <el-descriptions-item label="原子">
            {{ atomText(current.atom_ids) || '平脉，无原子' }}
          </el-descriptions-item>
          <el-descriptions-item label="未识别">
            {{ (current.unmapped || []).join('、') || '无' }}
          </el-descriptions-item>
          <el-descriptions-item label="原始报告 ID">
            {{ current.payload_id }}
          </el-descriptions-item>
        </el-descriptions>
      </template>
    </el-drawer>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { listPulseRecords } from '@/api/review'
import { useCatalogStore } from '@/stores/catalog'
import { atomLabels } from './atom-label'

const catalog = useCatalogStore()

const props = defineProps({ patientId: { type: String, required: true } })
const records = ref([])
const range = ref([])
const detailOpen = ref(false)
const current = ref(null)

onMounted(() => catalog.ensureLoaded())
const atomText = (ids) => atomLabels(catalog.byId, ids).join('、')

const short = (value) => String(value || '').slice(0, 10)
const handSummary = (hand) =>
  [hand?.cun, hand?.guan, hand?.chi].filter(Boolean).join(' / ') || '—'
const handFull = (hand) =>
  `summary：${hand?.summary || '—'}；寸 ${hand?.cun || '—'}；关 ${hand?.guan || '—'}；尺 ${hand?.chi || '—'}`

async function load() {
  const params = {}
  if (range.value?.length === 2) {
    params.from = range.value[0].toISOString().slice(0, 10)
    params.to = range.value[1].toISOString().slice(0, 10)
  }
  records.value = (await listPulseRecords(props.patientId, params)).records
}

function open(row) {
  current.value = row
  detailOpen.value = true
}

onMounted(load)
</script>

<style scoped>
.filters { display: flex; gap: 8px; margin-bottom: 12px; }
h3 { font-size: 15px; }
:deep(.el-table__row) { cursor: pointer; }
</style>
