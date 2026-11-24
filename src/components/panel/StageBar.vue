<template>
  <div class="bar" :class="{ bad: stage === 'halted' }">
    <span
      v-for="step in steps"
      :key="step.key"
      class="step"
      :class="{ done: reached(step.key), now: step.key === stage }"
    >
      {{ step.label }}
    </span>
  </div>
</template>

<script setup>
const props = defineProps({
  stage: { type: String, default: 'created' },
  frozen: Boolean
})

const steps = [
  { key: 'created', label: '待录入' },
  { key: 'normalized', label: '已录入' },
  { key: 'awaiting_followup', label: '待补充' },
  { key: 'diagnosed', label: '已辨证' },
  { key: 'formulated', label: '已出方' },
  { key: 'completed', label: '已结束' }
]

const order = steps.map((step) => step.key)

function reached(key) {
  return order.indexOf(props.stage) >= order.indexOf(key)
}
</script>

<style scoped>
.bar {
  display: flex;
  gap: 4px;
  padding: 10px 12px;
  border-bottom: 1px solid var(--line);
}

.step {
  flex: 1;
  text-align: center;
  font-size: 11px;
  padding: 3px 0;
  border-radius: 6px;
  background: #f0ece3;
  color: var(--muted);
}

.step.done {
  background: #e3efdc;
  color: #3f6b36;
}

.step.now {
  outline: 1px solid var(--brand);
}

.bar.bad .step {
  background: #f7dcdc;
  color: var(--warn);
}
</style>
