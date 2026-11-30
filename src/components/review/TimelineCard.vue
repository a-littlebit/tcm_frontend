<template>
  <article class="card">
    <div class="when">
      <span class="dot" :class="{ future: visit.stage === 'created' }" />
      <time>{{ shortDate(visit.visited_at) }}</time>
      <el-tag size="small" v-if="visit.stage === 'completed'">已完成</el-tag>
      <el-tag size="small" type="warning" v-else-if="visit.stage === 'halted'">已中止</el-tag>
    </div>
    <h3>{{ visit.title || '未命名就诊' }}</h3>
    <div class="facts">
      <span v-if="visit.syndrome"><b>证型</b> {{ visit.syndrome }}</span>
      <span v-if="visit.formula"><b>主方</b> {{ visit.formula }}</span>
      <span v-if="visit.scale"><b>量表</b> {{ visit.scale.total }} 分</span>
      <span v-if="visit.pulse"><b>脉象</b> {{ visit.pulse.summary || '平' }}</span>
    </div>
    <div v-if="visit.tongue_atoms?.length" class="tags">
      <el-tag v-for="atom in visit.tongue_atoms" :key="atom" size="small" type="info">
        {{ atomLabel(atom) }}
      </el-tag>
    </div>
    <div class="buttons">
      <el-button size="small" v-if="visit.has_emr" @click="$emit('emr', visit)">查看病历</el-button>
      <el-button size="small" @click="$emit('advice', visit)">调方建议</el-button>
      <el-button
        size="small"
        v-if="visit.stage !== 'completed'"
        @click="$emit('continue', visit)"
      >继续就诊</el-button>
    </div>
  </article>
</template>

<script setup>
import { onMounted } from 'vue'
import { useCatalogStore } from '@/stores/catalog'
import { atomLabel as labelOf } from './atom-label'

const catalog = useCatalogStore()
onMounted(() => catalog.ensureLoaded())
const atomLabel = (id) => labelOf(catalog.byId, id)

defineProps({ visit: { type: Object, required: true } })
defineEmits(['emr', 'advice', 'continue'])
const shortDate = (value) => String(value || '').slice(0, 10)
</script>

<style scoped>
.card {
  padding: 12px 16px;
  margin: 0 0 12px 18px;
  border-left: 2px solid var(--line);
  position: relative;
}
.dot {
  width: 9px; height: 9px; border-radius: 50%;
  background: var(--brand); position: absolute; left: -23px; top: 16px;
}
.dot.future { background: var(--muted); }
.when { display: flex; align-items: center; gap: 8px; font-size: 12px; color: var(--muted); }
h3 { font-size: 14px; margin: 6px 0; }
.facts { display: flex; gap: 14px; flex-wrap: wrap; font-size: 12px; color: var(--text); }
.facts b { color: var(--muted); font-weight: 400; margin-right: 3px; }
.tags { margin-top: 6px; display: flex; gap: 4px; }
.buttons { margin-top: 8px; display: flex; gap: 6px; }
</style>
