<template>
  <details class="tool" :class="call.status">
    <summary>
      <span class="dot" />
      <span class="name">{{ call.name }}</span>
      <span class="brief">{{ call.summary || call.argsSummary || '执行中…' }}</span>
      <span class="state">{{ label }}</span>
    </summary>
    <pre v-if="call.argsSummary">入参：{{ call.argsSummary }}</pre>
    <pre v-if="call.summary">结果：{{ call.summary }}</pre>
  </details>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({ call: { type: Object, required: true } })

const label = computed(
  () => ({ running: '进行中', ok: '完成', error: '失败' })[props.call.status] || ''
)
</script>

<style scoped>
.tool {
  margin: 6px 0;
  border: 1px dashed var(--line);
  border-radius: 8px;
  background: #fbfaf7;
  font-size: 12px;
}

summary {
  display: flex;
  gap: 8px;
  align-items: center;
  padding: 6px 10px;
  cursor: pointer;
  color: var(--muted);
  list-style: none;
}

summary::-webkit-details-marker {
  display: none;
}

.dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #c9a227;
  flex-shrink: 0;
}

.tool.ok .dot {
  background: #4f7a46;
}

.tool.error .dot {
  background: var(--warn);
}

.name {
  color: var(--text);
  font-weight: 500;
}

.brief {
  flex: 1;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

pre {
  margin: 0;
  padding: 6px 10px;
  border-top: 1px dashed var(--line);
  white-space: pre-wrap;
  word-break: break-all;
  color: var(--muted);
  font-family: inherit;
}
</style>
