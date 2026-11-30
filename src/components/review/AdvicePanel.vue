<template>
  <div v-if="loading" class="muted">加载中…</div>
  <div v-else-if="advice">
    <template v-if="!advice.formula">
      <el-empty description="尚未出方，无调方建议" />
    </template>
    <template v-else>
      <el-card shadow="never" class="block">
        <h3>{{ advice.formula.name }}</h3>
        <p class="muted">{{ advice.formula.syndrome }}</p>
        <p><b>组成：</b>{{ (advice.formula.composition || []).join('、') || '—' }}</p>
        <p><b>用法：</b>{{ advice.formula.dosage || '—' }}</p>
        <p><b>疗程：</b>{{ advice.formula.course || '—' }}</p>
      </el-card>

      <el-card shadow="never" class="block" v-if="advice.adjustments.length">
        <h4>随症加减</h4>
        <div v-for="(item, i) in advice.adjustments" :key="i" class="adjust">
          <el-tag size="small">{{ item.when }}</el-tag>
          <span>加 {{ item.add.join('、') }}</span>
          <span class="muted">因 {{ atomText(item.matched_atoms) }}</span>
        </div>
      </el-card>

      <el-card shadow="never" class="block" v-if="advice.skipped.length">
        <h4>需医生判断</h4>
        <div v-for="(item, i) in advice.skipped" :key="i" class="adjust">
          <el-tag size="small" type="warning">{{ item.when }}</el-tag>
          <span>原文加减：{{ item.add.join('、') }}</span>
          <span class="muted">无对应原子，未自动命中</span>
        </div>
      </el-card>

      <el-card shadow="never" class="block" v-if="advice.verdict">
        <h4>跨次判断</h4>
        <el-tag :type="verdictType">{{ verdictLabel }}</el-tag>
        <p class="muted">{{ advice.verdict.reason }}</p>
        <p class="muted">
          量表变化 {{ advice.verdict.basis.scale_delta ?? '无基线' }} 分 ·
          证型{{ advice.verdict.basis.syndrome_changed ? '已变' : '未变' }}
        </p>
      </el-card>
      <p v-else class="muted">首诊，无对比基线</p>

      <el-alert
        v-for="(caution, i) in advice.cautions"
        :key="i"
        :title="caution"
        type="warning"
        :closable="false"
        class="block"
      />
    </template>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { getAdvice } from '@/api/review'
import { useCatalogStore } from '@/stores/catalog'
import { atomLabels } from './atom-label'

const catalog = useCatalogStore()

const props = defineProps({ sessionId: { type: String, required: true } })
const advice = ref(null)
const loading = ref(true)

onMounted(() => catalog.ensureLoaded())
const atomText = (ids) => atomLabels(catalog.byId, ids).join('、')

const verdictLabel = computed(() => ({
  continue: '继服原方', adjust: '原方加减', reassess: '重新辨证'
}[advice.value?.verdict?.kind] || ''))
const verdictType = computed(() => ({
  continue: 'success', adjust: 'warning', reassess: 'danger'
}[advice.value?.verdict?.kind] || 'info'))

onMounted(async () => {
  try {
    advice.value = await getAdvice(props.sessionId)
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
.block { margin-bottom: 12px; }
h3 { font-size: 15px; margin: 0 0 4px; }
h4 { font-size: 13px; margin: 0 0 8px; }
p { font-size: 13px; margin: 4px 0; }
.adjust {
  display: flex; gap: 8px; align-items: baseline;
  flex-wrap: wrap; margin: 6px 0; font-size: 13px;
}
.muted { color: var(--muted); font-size: 12px; }
</style>
