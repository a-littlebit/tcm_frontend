<template>
  <div class="trend">
    <div class="title">{{ title }}</div>
    <svg viewBox="0 0 240 60" width="100%" height="60" role="img" :aria-label="title">
      <polyline :points="points" fill="none" stroke="var(--brand)" stroke-width="2" />
    </svg>
    <div class="last">{{ last }}</div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { linePoints } from '@/lib/review/chart'

const props = defineProps({
  title: { type: String, required: true },
  values: { type: Array, default: () => [] },
  last: { type: String, default: '' }
})
const points = computed(() => linePoints(props.values))
</script>

<style scoped>
.trend {
  padding: 10px;
  border: 1px solid var(--line);
  border-radius: 8px;
  background: var(--panel);
}
.title { font-size: 12px; color: var(--muted); margin-bottom: 4px; }
.last { font-size: 11px; color: var(--muted); text-align: right; }
</style>
