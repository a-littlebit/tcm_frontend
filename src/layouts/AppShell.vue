<template>
  <div class="shell">
    <NavRail />
    <router-view />
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import NavRail from '@/components/shell/NavRail.vue'
import { useCapabilitiesStore } from '@/stores/capabilities'

const capabilities = useCapabilitiesStore()

onMounted(() => {
  capabilities.ensureLoaded()
})
</script>

<style scoped>
.shell {
  display: flex;
  height: 100vh;
  overflow: hidden;
}
</style>
