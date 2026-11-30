<template>
  <el-table :data="visits" size="small" border @row-click="rowClick">
    <el-table-column label="就诊日期" width="118">
      <template #default="{ row }">{{ short(row.visited_at) }}</template>
    </el-table-column>
    <el-table-column label="证型" min-width="120">
      <template #default="{ row }">
        <span v-if="row.syndrome">{{ row.syndrome }}</span>
        <span v-else class="muted">未辨证</span>
      </template>
    </el-table-column>
    <el-table-column label="主方" min-width="120">
      <template #default="{ row }">
        <span v-if="row.formula">{{ row.formula }}</span>
        <span v-else class="muted">—</span>
      </template>
    </el-table-column>
    <el-table-column label="量表" width="92" align="right">
      <template #default="{ row }">
        <span v-if="row.scale" class="score">{{ row.scale.total }}</span>
        <span v-else class="muted">—</span>
      </template>
    </el-table-column>
    <el-table-column label="脉象" width="92">
      <template #default="{ row }">
        <span v-if="row.pulse">{{ row.pulse.summary || '平' }}</span>
        <span v-else class="muted">—</span>
      </template>
    </el-table-column>
    <el-table-column label="舌象原子变化" min-width="180">
      <template #default="{ row }">
        <span v-if="diffOf(row)">
          <el-tag v-for="atom in diffOf(row).added" :key="atom" size="small" type="success">
            +{{ atomLabel(atom) }}
          </el-tag>
          <el-tag v-for="atom in diffOf(row).removed" :key="atom" size="small" type="danger">
            −{{ atomLabel(atom) }}
          </el-tag>
        </span>
        <span v-else class="muted">{{ row.tongue_atoms?.length ? '无变化' : '—' }}</span>
      </template>
    </el-table-column>
    <el-table-column label="阶段" width="90">
      <template #default="{ row }">
        <el-tag size="small" :type="row.stage === 'completed' ? 'info' : 'warning'">
          {{ stageLabel(row.stage) }}
        </el-tag>
      </template>
    </el-table-column>
  </el-table>
</template>

<script setup>
import { onMounted } from 'vue'
import { useCatalogStore } from '@/stores/catalog'
import { atomLabel as labelOf } from './atom-label'

const catalog = useCatalogStore()
onMounted(() => catalog.ensureLoaded())

function atomLabel(atomId) {
  return labelOf(catalog.byId, atomId)
}

const props = defineProps({
  visits: { type: Array, default: () => [] },
  // session_id → { added: [...], removed: [...] }，由后端 trends.tongue 对齐而来
  tongueDiffs: { type: Object, default: () => ({}) }
})
const emit = defineEmits(['select'])

const short = (value) => String(value || '').slice(0, 10)
const stageLabel = (stage) => ({
  created: '待录入', normalized: '已录入', awaiting_followup: '待补充',
  diagnosed: '已辨证', formulated: '已出方', completed: '已完成', halted: '已中止'
}[stage] || stage)
const diffOf = (row) => props.tongueDiffs[row.session_id]

function rowClick(row) {
  emit('select', row)
}
</script>

<style scoped>
.score { font-weight: 600; color: var(--brand); }
.muted { color: var(--muted); }
:deep(.el-table__row) { cursor: pointer; }
:deep(.el-tag) { margin-right: 3px; }
</style>
