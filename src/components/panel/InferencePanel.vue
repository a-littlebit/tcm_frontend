<template>
  <section class="panel">
    <StageBar :stage="snapshot?.stage || 'created'" :frozen="snapshot?.frozen" />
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
  initialTab: { type: String, default: 'evidence' }
})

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

.tabs {
  flex: 1;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  padding: 0 12px;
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
