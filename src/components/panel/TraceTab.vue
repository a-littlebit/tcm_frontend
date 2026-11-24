<template>
  <div class="tab">
    <div class="filters">
      <el-select v-model="filter" size="small" style="width: 140px">
        <el-option label="全部工具" value="" />
        <el-option v-for="name in names" :key="name" :label="name" :value="name" />
      </el-select>
      <el-checkbox v-model="onlyFailed" size="small">只看失败</el-checkbox>
      <span class="count">{{ rows.length }} 次调用</span>
    </div>

    <p v-if="!rows.length" class="muted">还没有工具调用。</p>

    <div v-for="(row, index) in rows" :key="index" class="row" :class="{ bad: !row.ok }">
      <div class="line">
        <span class="turn">第 {{ row.turn }} 轮</span>
        <span class="name">{{ row.name }}</span>
        <span class="state">{{ row.ok ? '成功' : '失败' }}</span>
      </div>
      <div v-if="row.args" class="detail">入参：{{ row.args }}</div>
      <div v-if="row.result" class="detail">结果：{{ row.result }}</div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'

const props = defineProps({ messages: { type: Array, default: () => [] } })

const filter = ref('')
const onlyFailed = ref(false)

const all = computed(() => {
  const rows = []
  let turn = 0
  for (const message of props.messages) {
    if (message.role === 'user') turn += 1
    for (const call of message.tool_calls || []) {
      rows.push({
        turn,
        name: call.name,
        args: call.args,
        result: call.result,
        ok: call.ok !== false
      })
    }
  }
  return rows
})

const names = computed(() => [...new Set(all.value.map((row) => row.name))])

const rows = computed(() =>
  all.value.filter((row) => {
    if (filter.value && row.name !== filter.value) return false
    if (onlyFailed.value && row.ok) return false
    return true
  })
)
</script>

<style scoped>
.tab {
  font-size: 12px;
}

.filters {
  display: flex;
  gap: 12px;
  align-items: center;
  margin-bottom: 8px;
}

.count {
  margin-left: auto;
  color: var(--muted);
  font-size: 11px;
}

.muted {
  color: var(--muted);
}

.row {
  border: 1px solid var(--line);
  border-radius: 8px;
  padding: 6px 8px;
  margin-bottom: 6px;
}

.row.bad {
  border-color: #e6b3b3;
  background: #fbf0f0;
}

.line {
  display: flex;
  gap: 8px;
  align-items: center;
}

.turn {
  color: var(--muted);
  font-size: 11px;
}

.name {
  font-weight: 500;
}

.state {
  margin-left: auto;
  font-size: 11px;
  color: var(--muted);
}

.detail {
  font-size: 11px;
  color: var(--muted);
  white-space: pre-wrap;
  word-break: break-all;
}
</style>
