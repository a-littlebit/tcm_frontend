<template>
  <nav class="rail">
    <div class="logo">智脉</div>
    <router-link
      v-for="item in items"
      :key="item.to"
      :to="item.to"
      class="item"
      :class="{ active: isActive(item) }"
    >
      <span class="icon">{{ item.icon }}</span>
      <span class="text">{{ item.label }}</span>
    </router-link>
    <div class="spacer" />
    <div class="doctor">{{ shortName }}</div>
    <button class="item as-button" @click="logout">退出</button>
  </nav>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()

const items = [
  { to: '/sessions', label: '会话', icon: '◍' },
  { to: '/patients', label: '患者', icon: '◉' },
  { to: '/review', label: '回溯', icon: '◔' },
  { to: '/graph', label: '图谱', icon: '◈' }
]

const active = computed(() => route.path)
const shortName = computed(() => {
  const user = auth.user
  if (!user) return ''
  return (user.display_name || user.username || '').slice(0, 6)
})

function isActive(item) {
  if (item.to === '/patients') {
    return active.value === '/' || active.value.startsWith('/patients')
  }
  return active.value.startsWith(item.to)
}

function logout() {
  auth.logout()
  router.replace({ name: 'login' })
}

onMounted(() => {
  if (!auth.user) auth.loadMe().catch(() => {})
})
</script>

<style scoped>
.rail {
  width: 64px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 12px 0;
  background: var(--panel);
  border-right: 1px solid var(--line);
  flex-shrink: 0;
}

.logo {
  font-size: 13px;
  font-weight: 500;
  color: var(--brand);
  margin-bottom: 12px;
}

.item {
  display: grid;
  justify-items: center;
  gap: 2px;
  width: 52px;
  padding: 8px 0;
  border-radius: 10px;
  font-size: 11px;
  color: var(--muted);
  text-decoration: none;
  background: none;
  border: none;
  cursor: pointer;
  font-family: inherit;
}

.item.active {
  background: #eef3ea;
  color: var(--brand);
}

.icon {
  font-size: 16px;
}

.spacer {
  flex: 1;
}

.doctor {
  font-size: 10px;
  color: var(--muted);
  margin-bottom: 4px;
  max-width: 52px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
