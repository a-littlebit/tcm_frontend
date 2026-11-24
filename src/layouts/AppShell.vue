<template>
  <div class="shell">
    <NavRail />
    <router-view />
  </div>
</template>

<script setup>
import NavRail from '@/components/shell/NavRail.vue'
</script>

<style scoped>
.shell {
  display: flex;
  height: 100vh;
  overflow: hidden;
}
</style>
