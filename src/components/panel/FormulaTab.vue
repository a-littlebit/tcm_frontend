<template>
  <div class="tab">
    <template v-if="view && (view.primary || (view.backup && view.backup.length))">
      <div v-if="view.primary" class="primary">
        <h3>{{ view.primary }}</h3>
        <p class="muted">证型：{{ view.syndrome }} · {{ view.tier }}</p>
        <p class="muted small">组成与用法见「病历」页签或对话里的出方结果。</p>
      </div>

      <div v-if="view.backup && view.backup.length" class="block">
        <h4>备选</h4>
        <p>{{ view.backup.join('、') }}</p>
      </div>

      <div v-if="view.blocked && view.blocked.length" class="block danger">
        <h4>被安全规则拦下</h4>
        <p v-for="item in view.blocked" :key="item.name">
          {{ item.name }}：{{ item.reasons.join('；') }}
        </p>
      </div>

      <div v-if="view.warnings && view.warnings.length" class="block warn">
        <h4>注意</h4>
        <p v-for="item in view.warnings" :key="item">{{ item }}</p>
      </div>

      <div v-if="ancient.length" class="block">
        <h4>古籍佐证</h4>
        <p v-for="item in ancient" :key="item.name">
          {{ item.name }}《{{ item.source }}》
          <em>{{ directionText(item.direction) }}</em>
        </p>
      </div>
    </template>

    <p v-else class="muted">还没有方剂结论。证据充分后，助理会调用 recommend_formulas。</p>
  </div>
</template>

<script setup>
defineProps({
  view: { type: Object, default: null },
  ancient: { type: Array, default: () => [] }
})

const DIRECTION_TEXT = { support: '同向佐证', opposite: '反向参考', unknown: '参考' }
const directionText = (direction) => DIRECTION_TEXT[direction] || '参考'
</script>

<style scoped>
.tab {
  font-size: 12px;
}

h3 {
  font-size: 15px;
  margin: 0 0 4px;
}

h4 {
  font-size: 12px;
  margin: 0 0 4px;
  color: var(--muted);
  font-weight: 500;
}

.muted {
  color: var(--muted);
  line-height: 1.7;
}

.small {
  font-size: 11px;
}

.block {
  margin-top: 12px;
}

.danger {
  color: var(--warn);
}

.warn {
  color: #a36a00;
}

em {
  font-style: normal;
  color: var(--muted);
}
</style>
