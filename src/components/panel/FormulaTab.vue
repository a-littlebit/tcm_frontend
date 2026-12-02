<template>
  <div class="tab">
    <div class="selected-bar" :class="{ locked }">
      <span class="summary">{{ summaryText }}</span>
      <span v-if="locked" class="lock">已锁定</span>
    </div>

    <template v-if="hasFormula">
      <div v-if="view.primary" class="primary">
        <h3>{{ view.primary }}</h3>
        <label
          v-for="item in primaryCandidates"
          :key="item.name"
          class="pick-row"
        >
          <input
            type="radio"
            name="formula-selection"
            :value="item.name"
            :checked="item.name === selectedName"
            :disabled="locked"
            @change="onSelect(item.name)"
          />
          <span>{{ item.label }}</span>
        </label>
        <p class="muted">证型：{{ view.syndrome }} · {{ view.tier }}</p>
        <p class="muted small">组成与用法见「病历」页签或对话里的出方结果。</p>
      </div>

      <div v-if="view.backup && view.backup.length" class="block">
        <h4>备选</h4>
        <label
          v-for="item in backupCandidates"
          :key="item.name"
          class="pick-row"
        >
          <input
            type="radio"
            name="formula-selection"
            :value="item.name"
            :checked="item.name === selectedName"
            :disabled="locked"
            @change="onSelect(item.name)"
          />
          <span>{{ item.label }}</span>
        </label>
        <p v-if="!backupCandidates.length">{{ view.backup.join('、') }}</p>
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

    <div v-if="ancient.length || extraAncient.length" class="block ancient">
      <h4>典籍参考<span class="hint">相似推荐，非治疗建议</span></h4>
      <div v-for="item in ancient" :key="item.name" class="ancient-row">
        <p class="name">
          <label v-if="isPickable(item.name)" class="pick-inline">
            <input
              type="radio"
              name="formula-selection"
              :value="item.name"
              :checked="item.name === selectedName"
              :disabled="locked"
              @change="onSelect(item.name)"
            />
          </label>
          {{ item.name }}<span v-if="item.source">《{{ item.source }}》</span>
        </p>
        <p v-if="item.function" class="muted">{{ item.function }}</p>
        <p v-if="item.composition_raw" class="muted small">组成：{{ item.composition_raw }}</p>
        <p v-if="item.usage" class="muted small">用法：{{ item.usage }}</p>
        <p v-if="isPickable(item.name)" class="muted small disclaimer">
          原文剂量未校订，不可直接照用
        </p>
      </div>
      <label
        v-for="item in extraAncient"
        :key="item.name"
        class="pick-row ancient-pick"
      >
        <input
          type="radio"
          name="formula-selection"
          :value="item.name"
          :checked="item.name === selectedName"
          :disabled="locked"
          @change="onSelect(item.name)"
        />
        <span>{{ item.label }}</span>
      </label>
      <p class="muted small">原文剂量未校订，不可直接照用。</p>
    </div>

    <div v-if="!hasFormula && composite" class="block warn">
      <h4>疑似复合证型</h4>
      <p>{{ compositeNames }} 同时成立，需医生鉴别，暂不出方。</p>
      <p class="muted small">请在「辨证」页签确认证型后再出方。</p>
    </div>
    <p v-else-if="!hasFormula" class="muted">还没有方剂结论。证据充分后，助理会调用 recommend_formulas。</p>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useSessionsStore } from '@/stores/sessions'
import { candidateList, selectionLabel } from './formula-selection'
import { compositeNames as namesOf } from './diagnosis-need'

const props = defineProps({
  view: { type: Object, default: null },
  ancient: { type: Array, default: () => [] }
})

const sessions = useSessionsStore()

// 面板数据以 sessions.snapshot 为准；props 保持现状，供既有展示与独立挂载使用。
const snapshot = computed(() =>
  sessions.snapshot || { formulas: props.view, ancient: props.ancient }
)
const locked = computed(() => Boolean(sessions.snapshot && sessions.snapshot.emr))

// 纯函数约定病历生成后候选为空；面板仍需展示禁用的单选行，所以渲染时忽略锁定。
const candidates = computed(() => candidateList({ ...snapshot.value, emr: null }))
const primaryCandidates = computed(() => candidates.value.filter((c) => c.origin === 'primary'))
const backupCandidates = computed(() => candidates.value.filter((c) => c.origin === 'backup'))
const ancientCandidates = computed(() => candidates.value.filter((c) => c.source === 'ancient'))
const shownAncientNames = computed(() => new Set(props.ancient.map((item) => item.name)))
const extraAncient = computed(() =>
  ancientCandidates.value.filter((c) => !shownAncientNames.value.has(c.name))
)
const isPickable = (name) => ancientCandidates.value.some((c) => c.name === name)

const selectedName = computed(() => {
  const selected = sessions.snapshot && sessions.snapshot.selected_formula
  return selected && selected.name
})
const summaryText = computed(() =>
  selectionLabel(sessions.snapshot && sessions.snapshot.selected_formula)
)

function onSelect(name) {
  if (locked.value || !sessions.currentId || name === selectedName.value) return
  sessions.selectFormula(name)
}

// 「有方剂结论」与「无方剂结论」两处判断必须同源，收成一个 computed。
const hasFormula = computed(() =>
  Boolean(props.view && (props.view.primary || (props.view.backup && props.view.backup.length)))
)

// 复合证型时后端不出方，面板要说明原因，而不是显示「还没有结论」。
const composite = computed(() => sessions.snapshot?.diagnosis?.composite || null)
const compositeNames = computed(() => namesOf(composite.value))
</script>

<style scoped>
.tab {
  font-size: 12px;
}

.selected-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  background: #f0e6d2;
  border: 1px solid #d6c39c;
  border-radius: 6px;
  padding: 6px 8px;
  margin-bottom: 8px;
}

.selected-bar .summary {
  font-weight: 600;
}

.selected-bar .lock {
  margin-left: auto;
  color: #0a7;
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

.pick-row,
.pick-inline {
  display: flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
}

.pick-row {
  padding: 4px 0;
  border-bottom: 1px dashed var(--line);
}

.pick-inline {
  display: inline-flex;
  margin-right: 4px;
  vertical-align: middle;
}

.ancient-row {
  border-bottom: 1px dashed var(--line);
  padding: 4px 0;
}
.ancient-row .name {
  margin: 0;
}
.ancient-pick {
  padding: 4px 0;
}
.disclaimer {
  margin: 0;
}
.hint {
  margin-left: 6px;
  font-size: 10px;
  color: var(--muted);
}
</style>
