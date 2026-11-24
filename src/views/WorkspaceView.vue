<template>
  <div class="workspace">
    <SessionList @select="select" @create="drawer = true" />

    <main class="main">
      <div v-if="!sessions.currentId" class="empty">
        <h2>开始一次门诊</h2>
        <p>左侧点「+ 新建」，选一位患者，然后描述他/她的症状。</p>
      </div>
      <div v-else class="pane">
        <section class="chat-slot">
          <header class="head">
            <span>{{ currentTitle }}</span>
            <span class="stage">{{ sessions.snapshot?.stage }}</span>
          </header>
          <p class="muted">对话区（Task 17）</p>
        </section>
        <section class="panel-slot">
          <p class="muted">推理面板（Task 18 接入）</p>
        </section>
      </div>
    </main>

    <NewSessionDrawer v-model="drawer" @created="select" />
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { ElMessage } from 'element-plus'
import SessionList from '@/components/shell/SessionList.vue'
import NewSessionDrawer from '@/components/shell/NewSessionDrawer.vue'
import { useAuthStore } from '@/stores/auth'
import { useSessionsStore } from '@/stores/sessions'

const sessions = useSessionsStore()
const auth = useAuthStore()
const drawer = ref(false)

const currentTitle = computed(() => {
  const item = sessions.items.find((s) => s.session_id === sessions.currentId)
  return item?.patient?.name || item?.title || '未命名会话'
})

onMounted(async () => {
  try {
    if (!auth.user) await auth.loadMe()
    await sessions.refreshList()
    if (sessions.items.length) await select(sessions.items[0].session_id)
  } catch (error) {
    ElMessage.error(error.message)
  }
})

async function select(sessionId) {
  try {
    await sessions.open(sessionId)
  } catch (error) {
    ElMessage.error(error.message)
  }
}
</script>

<style scoped>
.workspace {
  flex: 1;
  display: flex;
  min-width: 0;
}

.main {
  flex: 1;
  display: flex;
  min-width: 0;
}

.empty {
  margin: auto;
  text-align: center;
  color: var(--muted);
  font-size: 13px;
}

.empty h2 {
  font-size: 16px;
  color: var(--text);
  margin-bottom: 6px;
}

.pane {
  flex: 1;
  display: flex;
  min-width: 0;
}

.chat-slot {
  flex: 0 0 52%;
  border-right: 1px solid var(--line);
  background: #faf8f4;
  padding: 12px 14px;
}

.panel-slot {
  flex: 1;
  padding: 12px 14px;
  background: var(--panel);
}

.head {
  display: flex;
  justify-content: space-between;
  font-size: 13px;
  margin-bottom: 8px;
}

.stage {
  font-size: 11px;
  color: var(--muted);
}

.muted {
  color: var(--muted);
  font-size: 12px;
}
</style>
