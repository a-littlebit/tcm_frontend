<template>
  <div class="tab">
    <div v-if="flags.length" class="flags">
      <strong>红旗</strong>
      <p v-for="(flag, index) in flags" :key="index">{{ flag }}</p>
    </div>

    <template v-if="view && view.top">
      <h3 class="top">
        {{ view.top.name }}<span class="tier">{{ tierText(view.top.tier) }}</span>
      </h3>
      <p class="muted">
        证据充分度：{{ view.sufficiency === 'sufficient' ? '充分' : '尚不充分' }}
        <span>· 症状判据命中 {{ symptomHits }} 项</span>
        <span v-if="modalityRows.length">
          · 舌脉 {{ modalityHits }}/{{ modalityRows.length }} 项（舌脉参考相关指南不参与系统判定）
        </span>
      </p>

      <div v-if="symptomRows.length" class="block">
        <h4>判据命中</h4>
        <div v-for="(row, index) in symptomRows" :key="index" class="evidence-row">
          <div class="evidence-head">
            <span class="mark">{{ row.mark }}</span>
            <span class="kind">{{ row.kindText }}</span>
            <span>{{ row.text }}</span>
          </div>
          <div class="muted evidence-detail">{{ row.detail }}</div>
        </div>
      </div>

      <div v-if="modalityRows.length" class="block">
        <h4>舌脉参考<span class="hint">相关指南不参与系统判定</span></h4>
        <div v-for="(row, index) in modalityRows" :key="index" class="evidence-row">
          <div class="evidence-head">
            <span class="mark">{{ row.mark }}</span>
            <span class="kind">{{ row.kindText }}</span>
            <span>{{ row.text }}</span>
          </div>
          <div class="muted evidence-detail">{{ row.detail }}</div>
        </div>
      </div>

      <div v-if="view.missing && view.missing.length" class="block">
        <h4>还缺这些才能确认</h4>
        <ul>
          <li v-for="item in view.missing" :key="item">{{ item }}</li>
        </ul>
      </div>

      <div v-if="view.candidates && view.candidates.length" class="block">
        <h4>候选</h4>
        <div v-for="candidate in view.candidates" :key="candidate.syndrome_id" class="candidate">
          <div class="candidate-head">
            <span>{{ candidate.name }}</span>
            <em>{{ tierText(candidate.tier) }} · {{ needText(candidate.need) }}</em>
          </div>
          <div class="muted candidate-hits">{{ candidateHitText(candidate) }}</div>
        </div>
      </div>

      <div v-if="view.composite" class="block composite">
        <h4>疑似复合证型</h4>
        <p>{{ compositeNames }} 同时成立，需医生介入，暂不出方。</p>
        <template v-if="discriminators.length">
          <p class="muted">可参考的鉴别项：</p>
          <ul>
            <li v-for="item in discriminators" :key="item">{{ item }}</li>
          </ul>
        </template>
        <p v-else class="muted">两证判据完全重叠，追问无法区分，请人工判断。</p>
      </div>
    </template>

    <p v-else class="muted">
      还没有辨证结论。录入足够症状后，助理会调用 diagnose。
    </p>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { evidenceRows } from './diagnosis-evidence'
import { candidateHitText, compositeNames as namesOf, needText } from './diagnosis-need'

const props = defineProps({ view: { type: Object, default: null } })

const flags = computed(() => (props.view && props.view.red_flags) || [])
const evidence = computed(() => evidenceRows(props.view && props.view.evidence))
const symptomRows = computed(() =>
  evidence.value.filter((row) => row.kind === 'primary' || row.kind === 'secondary')
)
const modalityRows = computed(() =>
  evidence.value.filter((row) => row.kind === 'tongue' || row.kind === 'pulse')
)
const symptomHits = computed(
  () => symptomRows.value.filter((row) => row.satisfied).length
)
const modalityHits = computed(
  () => modalityRows.value.filter((row) => row.satisfied).length
)

const TIER_TEXT = { confirmed: '已确认', suspected: '疑似', excluded: '不成立' }
const tierText = (tier) => TIER_TEXT[tier] || tier

const compositeNames = computed(() => namesOf(props.view?.composite))
const discriminators = computed(() => props.view?.composite?.discriminators || [])
</script>

<style scoped>
.tab {
  font-size: 12px;
}

.top {
  font-size: 15px;
  margin: 0 0 4px;
}

.tier {
  margin-left: 6px;
  font-size: 11px;
  color: var(--brand);
}

.muted {
  color: var(--muted);
  line-height: 1.7;
}

.block {
  margin-top: 12px;
}

h4 {
  font-size: 12px;
  margin: 0 0 4px;
  color: var(--muted);
  font-weight: 500;
}

h4 .hint {
  margin-left: 6px;
  font-weight: 400;
  opacity: 0.8;
}

ul {
  margin: 0;
  padding-left: 16px;
  line-height: 1.7;
}

.candidate {
  padding: 4px 0;
  border-bottom: 1px dashed var(--line);
}

.candidate-head {
  display: flex;
  justify-content: space-between;
  gap: 8px;
}

.candidate-hits {
  font-size: 11px;
  line-height: 1.6;
}

.candidate em {
  font-style: normal;
  color: var(--muted);
}

.evidence-row {
  padding: 4px 0;
  border-bottom: 1px dashed var(--line);
}

.evidence-head {
  display: flex;
  align-items: baseline;
  gap: 6px;
}

.mark {
  font-weight: 600;
}

.kind {
  font-size: 11px;
  color: var(--muted);
}

.evidence-detail {
  font-size: 11px;
  padding-left: 4px;
}

.flags {
  border: 1px solid #e6b3b3;
  background: #fbf0f0;
  border-radius: 8px;
  padding: 8px 10px;
  margin-bottom: 10px;
  color: var(--warn);
}

.flags p {
  margin: 4px 0 0;
}
</style>
