<template>
  <div class="review-entry">
    <header class="head">
      <h1>疗效回溯</h1>
      <p class="muted">选择一位患者，查看其就诊时间轴与疗效趋势</p>
    </header>

    <div v-if="patients.loading" class="muted">加载中…</div>
    <template v-else>
      <PatientCard
        v-for="item in patients.items"
        :key="item.id"
        :patient="item"
        @select="openTimeline"
      />
      <el-empty v-if="!patients.items.length" description="还没有患者" />
    </template>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import PatientCard from '@/components/patient/PatientCard.vue'
import { usePatientsStore } from '@/stores/patients'

const route = useRoute()
const router = useRouter()
const patients = usePatientsStore()

function openTimeline(id) {
  router.push({ name: 'patient-detail', params: { id }, query: { tab: 'timeline' } })
}

onMounted(() => {
  patients.refreshList().catch(() => {})

  // 从外部带 patient 参数进来时，直接落到该患者的时间轴
  const patientId = route.query.patient
  if (patientId) {
    router.replace({
      name: 'patient-detail',
      params: { id: patientId },
      query: { tab: 'timeline' }
    })
  }
})
</script>

<style scoped>
.review-entry { flex: 1; padding: 20px 24px; overflow-y: auto; min-width: 0; }
.head { margin-bottom: 16px; }
h1 { font-size: 18px; font-weight: 600; margin: 0 0 4px; }
.muted { color: var(--muted); font-size: 13px; }
</style>
