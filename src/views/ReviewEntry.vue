<template>
  <div class="entry">
    <p v-if="error" class="error">{{ error }}</p>
    <p v-else>正在打开回溯…</p>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()
const error = ref('')

onMounted(() => {
  const patientId = route.query.patient
  if (patientId) {
    router.replace({
      name: 'patient-detail',
      params: { id: patientId },
      query: { tab: 'timeline' }
    })
  } else {
    // 没有 patient 参数就回患者列表选人——只有一套时间轴组件
    router.replace({ name: 'patients' })
  }
})
</script>

<style scoped>
.entry { padding: 24px; color: var(--muted); font-size: 13px; }
.error { color: var(--warn); }
</style>
