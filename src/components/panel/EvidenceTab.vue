<template>
  <div class="tab">
    <div class="actions">
      <el-button size="small" @click="open('')">+ 添加</el-button>
      <el-button size="small" @click="open('舌象')">舌象原子</el-button>
      <el-tooltip
        :disabled="tongueAvailable"
        :content="tongueHint"
        raw-content
        enterable
        placement="top"
      >
        <span class="tongue-entry">
          <el-button
            size="small"
            type="primary"
            plain
            :disabled="!tongueAvailable"
            @click="$emit('open-tongue')"
          >舌象识别</el-button>
        </span>
      </el-tooltip>
      <el-button size="small" @click="open('脉象')">脉象原子</el-button>
      <el-button size="small" @click="$emit('connect-pulse')">连接仪器</el-button>
      <el-button size="small" @click="$emit('open-graph')">在图谱中查看</el-button>
    </div>

    <div v-for="group in groups" :key="group.axis" class="group">
      <h4>{{ group.axis }}<span class="count">{{ group.rows.length }}</span></h4>
      <p v-if="!group.rows.length" class="muted">暂无</p>
      <div
        v-for="row in group.rows"
        :key="row.atom_id"
        class="row"
        :class="{ removed: row.status !== 'active' }"
      >
        <span class="name">{{ row.name }}</span>
        <span class="source" :class="row.source">{{ sourceLabel(row.source) }}</span>
        <span class="confidence">{{ percent(row.confidence) }}</span>
        <button
          v-if="row.status === 'active'"
          class="del"
          @click="$emit('remove', row.atom_id)"
        >
          删除
        </button>
        <span v-else class="state">已删除</span>
      </div>
    </div>

    <div v-if="denied.length" class="group denied-group">
      <h4>患者否认<span class="count">{{ denied.length }}</span></h4>
      <p class="muted small">只用于追问避重与留档，不参与辨证。</p>
      <div v-for="row in denied" :key="row.atom_id" class="row removed">
        <span class="name">{{ row.name }}</span>
        <span class="source">Agent</span>
        <span class="small">{{ row.raw }}<template v-if="row.reason"> / {{ row.reason }}</template></span>
      </div>
    </div>

    <div v-if="mentions.length" class="group mentions">
      <h4>原文摘录<span class="count">{{ mentions.length }}</span></h4>
      <p class="muted small">患者表述，未能对应到知识库原子；只用于红旗校验与留档，不参与辨证。</p>
      <div v-for="item in mentions" :key="item.mention_id" class="mention">
        <span>{{ item.text }}</span>
      </div>
    </div>

    <p v-if="unmapped.length" class="warn">
      未识别的脉象名：{{ unmapped.join('、') }}
    </p>

    <AtomPicker
      v-model="pickerOpen"
      :axis="pickerAxis"
      :title="pickerTitle"
      @confirm="onPicked"
    />
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import AtomPicker from '@/components/inputs/AtomPicker.vue'

const props = defineProps({
  evidence: { type: Array, default: () => [] },
  mentions: { type: Array, default: () => [] },
  unmapped: { type: Array, default: () => [] },
  tongueAvailable: { type: Boolean, default: false }
})
const emit = defineEmits(['add', 'remove', 'connect-pulse', 'open-graph', 'open-tongue'])

const pickerOpen = ref(false)
const pickerAxis = ref('')

// 舌象能力只在客户端可用，网页端是禁用态：提示里带上工作区入口，方便去找部署说明
const WORKSPACE_URL = 'https://github.com/a-littlebit/tcm-workspace'
const tongueHint =
  '<div style="max-width:240px;line-height:1.6">' +
  '算力有限，舌象识别仅支持客户端使用本地算力运行模型。<br />' +
  `参见：<a href="${WORKSPACE_URL}" target="_blank" rel="noopener noreferrer" ` +
  'style="color:#8fd3ff;text-decoration:underline;word-break:break-all">' +
  `${WORKSPACE_URL}</a></div>`

const axisOf = (atomId) => {
  if (atomId.startsWith('L1-T')) return '舌象'
  if (atomId.startsWith('L1-P')) return '脉象'
  return '问诊'
}

const groups = computed(() =>
  ['问诊', '舌象', '脉象'].map((axis) => ({
    axis,
    rows: props.evidence.filter((row) => axisOf(row.atom_id) === axis)
  }))
)

const denied = computed(() =>
  props.evidence.filter((row) => row.status === 'denied_by_agent')
)

const pickerTitle = computed(() =>
  pickerAxis.value ? `选择${pickerAxis.value}原子` : '选择原子'
)

const SOURCE_TEXT = {
  agent: '助理',
  text: '自述',
  doctor: '医生',
  click: '医生',
  tongue_model: '舌象识别',
  pulse_device: '脉象仪'
}
const sourceLabel = (source) => SOURCE_TEXT[source] || source

const percent = (value) => `${Math.round((value || 0) * 100)}%`

function open(axis) {
  pickerAxis.value = axis
  pickerOpen.value = true
}

function onPicked(atomIds) {
  emit('add', atomIds)
}
</script>

<style scoped>
.tab {
  font-size: 12px;
}

.tongue-entry {
  display: inline-flex;
}

.actions {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
  margin-bottom: 10px;
}

.group {
  margin-bottom: 12px;
}

h4 {
  font-size: 12px;
  color: var(--muted);
  margin: 0 0 4px;
  font-weight: 500;
}

.count {
  margin-left: 6px;
  color: #b5afa3;
}

.row {
  display: grid;
  grid-template-columns: 1fr 62px 40px 44px;
  gap: 6px;
  align-items: center;
  padding: 4px 0;
  border-bottom: 1px dashed var(--line);
}

.row.removed {
  opacity: 0.5;
  text-decoration: line-through;
}

.source {
  font-size: 10px;
  text-align: center;
  border-radius: 4px;
  background: #f0ece3;
  color: var(--muted);
  padding: 1px 0;
}

.source.doctor,
.source.click {
  background: #e3efdc;
  color: #3f6b36;
}

.source.tongue_model {
  background: #e4edf7;
  color: #35618c;
}

.source.pulse_device {
  background: #f5e6dc;
  color: #8c5a35;
}

.confidence {
  text-align: right;
  color: var(--muted);
}

.del {
  border: none;
  background: none;
  color: var(--warn);
  cursor: pointer;
  font-size: 11px;
  font-family: inherit;
}

.state {
  color: var(--muted);
  font-size: 11px;
}

.muted {
  color: var(--muted);
}

.mentions .small {
  font-size: 10px;
  margin: 0 0 4px;
}

.denied-group .small {
  font-size: 10px;
}

.denied-group p {
  margin: 0 0 4px;
}

.mention {
  padding: 4px 0;
  border-bottom: 1px dashed var(--line);
  color: var(--muted);
}

.warn {
  color: #a36a00;
  font-size: 11px;
}
</style>
