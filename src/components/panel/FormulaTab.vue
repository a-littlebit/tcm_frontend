<template>
  <div class="tab">
    <template v-if="hasFormula">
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
    </template>

    <div v-if="ancient.length" class="block ancient">
      <h4>典籍参考<span class="hint">相似推荐，非治疗建议</span></h4>
      <div v-for="item in ancient" :key="item.name" class="ancient-row">
        <p class="name">{{ item.name }}<span v-if="item.source">《{{ item.source }}》</span></p>
        <p v-if="item.function" class="muted">{{ item.function }}</p>
        <p v-if="item.composition_raw" class="muted small">组成：{{ item.composition_raw }}</p>
        <p v-if="item.usage" class="muted small">用法：{{ item.usage }}</p>
      </div>
      <p class="muted small">原文剂量未校订，不可直接照用。</p>
    </div>

    <p v-if="!hasFormula" class="muted">还没有方剂结论。证据充分后，助理会调用 recommend_formulas。</p>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  view: { type: Object, default: null },
  ancient: { type: Array, default: () => [] }
})

// 「有方剂结论」与「无方剂结论」两处判断必须同源，收成一个 computed。
const hasFormula = computed(() =>
  Boolean(props.view && (props.view.primary || (props.view.backup && props.view.backup.length)))
)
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

.ancient-row {
  border-bottom: 1px dashed var(--line);
  padding: 4px 0;
}
.ancient-row .name {
  margin: 0;
}
.hint {
  margin-left: 6px;
  font-size: 10px;
  color: var(--muted);
}
</style>
