<template>
  <section class="panel">
    <StageBar :stage="snapshot?.stage || 'created'" :frozen="snapshot?.frozen" />
    <div class="tabs-shell">
    <el-tabs v-model="tab" class="tabs">
      <el-tab-pane label="证据" name="evidence">
        <slot name="evidence">
          <p class="muted">证据面板尚未接入</p>
        </slot>
      </el-tab-pane>
      <el-tab-pane label="辨证" name="diagnosis">
        <DiagnosisTab :view="snapshot?.diagnosis" />
      </el-tab-pane>
      <el-tab-pane label="方剂" name="formula">
        <FormulaTab :view="snapshot?.formulas" :ancient="snapshot?.ancient || []" />
        <slot name="formula" />
      </el-tab-pane>
      <el-tab-pane name="emr">
        <template #label>
          病历<span v-if="snapshot?.emr" class="badge">新</span>
        </template>
        <slot name="emr">
          <p class="muted">病历页签尚未接入</p>
        </slot>
      </el-tab-pane>
      <el-tab-pane label="轨迹" name="trace">
        <TraceTab :messages="snapshot?.messages || []" />
      </el-tab-pane>
    </el-tabs>
    <div class="panel-tools">
      <el-button size="small" @click="$emit('back-patient')">← {{ patientName || '返回患者' }}</el-button>
      <el-button size="small" @click="$emit('open-scale')">填写疗效量表</el-button>
    </div>
    </div>
  </section>
</template>

<script setup>
import { ref } from 'vue'
import StageBar from './StageBar.vue'
import DiagnosisTab from './DiagnosisTab.vue'
import FormulaTab from './FormulaTab.vue'
import TraceTab from './TraceTab.vue'

const props = defineProps({
  snapshot: { type: Object, default: null },
  initialTab: { type: String, default: 'evidence' },
  patientName: { type: String, default: '' }
})

defineEmits(['back-patient', 'open-scale'])

// 外部可指定打开的页签（例如从时间轴「查看病历」直接落到 emr）
const tab = ref(props.initialTab)
</script>

<style scoped>
.panel {
  display: flex;
  flex-direction: column;
  background: var(--panel);
  min-width: 0;
  height: 100%;
}

.tabs-shell {
  position: relative;
  flex: 1;
  min-height: 0;
  display: flex;
}

.tabs {
  flex: 1;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  padding: 0 12px;
}

:deep(.el-tabs__header) {
  padding-right: 180px;
}

/* 参照 tabs-shell（标签行顶部），不再参照 .el-tabs__content，
   否则按钮会掉到标签行下方、和内容区按钮挤在一起 */
.panel-tools {
  position: absolute;
  top: 0;
  right: 12px;
  height: var(--el-tabs-header-height, 40px);
  z-index: 2;
  display: flex;
  align-items: center;
  gap: 8px;
}

:deep(.el-tabs__content) {
  flex: 1;
  overflow-y: auto;
  padding-top: 8px;
}

.badge {
  margin-left: 4px;
  font-size: 10px;
  color: #fff;
  background: var(--brand);
  border-radius: 6px;
  padding: 0 4px;
}

.muted {
  color: var(--muted);
  font-size: 12px;
}
</style>
