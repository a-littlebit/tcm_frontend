<template>
  <div class="page">
    <header class="head">
      <div>
        <h2>知识图谱</h2>
        <p class="hint">
          {{ sessionId ? '当前会话的证型邻域' : '随机取样（从会话进入可看自己的判断）' }}
        </p>
      </div>
      <div class="actions">
        <el-select
          v-model="sessionId"
          clearable
          placeholder="选择会话（可选）"
          style="width: 220px"
          @change="load"
        >
          <el-option
            v-for="item in sessions.items"
            :key="item.session_id"
            :label="`${item.patient?.name || item.title || '未命名'}｜${item.stage}`"
            :value="item.session_id"
          />
        </el-select>
        <el-button :loading="loading" @click="load">换一片</el-button>
      </div>
    </header>

    <div class="body">
      <GraphCanvas class="graph" :nodes="nodes" :edges="edges" @select="selected = $event" />
      <aside v-if="selected" class="detail">
        <h3>{{ selected.label }}</h3>
        <p class="muted">{{ (selected.labels || []).join(' / ') }}</p>
        <pre>{{ pretty(selected.title) }}</pre>
        <el-button size="small" @click="selected = null">关闭</el-button>
      </aside>
    </div>

    <p v-if="error" class="error">{{ error }}</p>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import GraphCanvas from '@/components/graph/GraphCanvas.vue'
import { fetchSubgraph } from '@/api/graph'
import { useSessionsStore } from '@/stores/sessions'

const route = useRoute()
const sessions = useSessionsStore()

const sessionId = ref(typeof route.query.session_id === 'string' ? route.query.session_id : '')
const nodes = ref([])
const edges = ref([])
const selected = ref(null)
const loading = ref(false)
const error = ref('')

onMounted(async () => {
  if (!sessions.items.length) {
    try {
      await sessions.refreshList()
    } catch {
      // 图谱不依赖列表
    }
  }
  await load()
})

async function load() {
  loading.value = true
  error.value = ''
  try {
    const data = await fetchSubgraph(sessionId.value)
    nodes.value = data.nodes
    edges.value = data.edges
    selected.value = null
  } catch (err) {
    error.value =
      err.code === 'graph_unavailable'
        ? '当前部署没有图谱能力（未接 Neo4j）'
        : err.message
  } finally {
    loading.value = false
  }
}

function pretty(value) {
  if (!value) return ''
  return Object.entries(value)
    .filter(([, item]) => item !== null && item !== '' && String(item).length < 120)
    .map(([key, item]) => `${key}: ${item}`)
    .join('\n')
}
</script>

<style scoped>
.page {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
  background: #faf8f4;
}

.head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  border-bottom: 1px solid var(--line);
  background: var(--panel);
}

h2 {
  font-size: 15px;
  margin: 0;
}

.hint {
  font-size: 11px;
  color: var(--muted);
  margin: 2px 0 0;
}

.actions {
  display: flex;
  gap: 8px;
}

.body {
  flex: 1;
  display: flex;
  min-height: 0;
}

.graph {
  flex: 1;
}

.detail {
  width: 280px;
  border-left: 1px solid var(--line);
  background: var(--panel);
  padding: 12px;
  overflow-y: auto;
  font-size: 12px;
}

.detail h3 {
  font-size: 14px;
  margin: 0 0 4px;
}

.detail pre {
  white-space: pre-wrap;
  word-break: break-all;
  color: var(--muted);
  font-family: inherit;
}

.muted {
  color: var(--muted);
}

.error {
  color: var(--warn);
  font-size: 12px;
  padding: 8px 16px;
}
</style>
