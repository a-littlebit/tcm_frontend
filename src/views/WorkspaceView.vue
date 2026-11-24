<template>
  <div class="workspace">
    <SessionList @select="select" @create="drawer = true" />

    <main class="main">
      <div v-if="sessions.currentId" class="visit-tools">
        <el-button size="small" @click="openScale">填写疗效量表</el-button>
      </div>
      <div v-if="!sessions.currentId" class="empty">
        <h2>开始一次门诊</h2>
        <p>左侧点「+ 新建」，选一位患者，然后描述他/她的症状。</p>
      </div>

      <div v-else class="pane">
        <ChatPanel
          class="chat"
          :snapshot="sessions.snapshot"
          :run="run.run"
          :busy="sessions.busy"
          :title="currentTitle"
          @send="send"
        />
        <InferencePanel class="panel" :snapshot="sessions.snapshot">
          <template #evidence>
            <EvidenceTab
              :evidence="sessions.snapshot?.evidence || []"
              :unmapped="unmapped"
              @add="addEvidence"
              @remove="removeEvidence"
              @connect-pulse="pulseOpen = true"
              @open-graph="openGraph"
            />
          </template>
          <template #formula>
            <div v-if="advice?.formula">
              <p><b>组成：</b>{{ advice.formula.composition.join('、') }}</p>
              <p><b>用法：</b>{{ advice.formula.dosage }}</p>
              <p><b>疗程：</b>{{ advice.formula.course }}</p>
              <AdvicePanel :session-id="sessions.currentId" />
            </div>
            <p v-else class="muted">尚未出方</p>
          </template>
          <template #emr>
            <EmrTab
              :emr="sessions.snapshot?.emr"
              :patient="sessions.snapshot?.patient"
              :doctor="auth.user"
              :template-html="templateHtml"
              :session-id="sessions.currentId"
              @ask="askForEmr"
              @saved="onEmrSaved"
            />
          </template>
        </InferencePanel>
      </div>
    </main>

    <NewSessionDrawer v-model="drawer" @created="select" />

    <el-drawer v-model="pulseOpen" title="脉象仪" size="560px">
      <PulseConnect @report="handlePulseReport" />
    </el-drawer>

    <el-drawer v-model="scaleOpen" title="疗效评估（44 题）" size="720px">
      <ScaleForm :initial="sessionScale?.scale" @submit="submitSessionScale" />
    </el-drawer>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import SessionList from '@/components/shell/SessionList.vue'
import NewSessionDrawer from '@/components/shell/NewSessionDrawer.vue'
import ChatPanel from '@/components/chat/ChatPanel.vue'
import InferencePanel from '@/components/panel/InferencePanel.vue'
import EvidenceTab from '@/components/panel/EvidenceTab.vue'
import { patchEvidence, postModality } from '@/api/sessions'
import PulseConnect from '@/components/inputs/PulseConnect.vue'
import EmrTab from '@/components/panel/EmrTab.vue'
import ScaleForm from '@/components/scale/ScaleForm.vue'
import { getScale, submitScale as postScale } from '@/api/scales'
import { getAdvice } from '@/api/review'
import AdvicePanel from '@/components/review/AdvicePanel.vue'
import { useAuthStore } from '@/stores/auth'
import { useSessionsStore } from '@/stores/sessions'
import { useRunStore } from '@/stores/run'

const sessions = useSessionsStore()
const router = useRouter()
const run = useRunStore()
const auth = useAuthStore()
const drawer = ref(false)
const unmapped = ref([])
const pulseOpen = ref(false)
const templateHtml = ref('')
const scaleOpen = ref(false)
const sessionScale = ref(null)
const advice = ref(null)

const currentTitle = computed(() => {
  const item = sessions.items.find((s) => s.session_id === sessions.currentId)
  return item?.patient?.name || item?.title || '未命名会话'
})

let refreshTimer = null

function scheduleRefresh() {
  clearTimeout(refreshTimer)
  refreshTimer = setTimeout(() => {
    sessions.reloadSnapshot().catch(() => {})
  }, 300)
}

function runHooks() {
  return {
    onStateChanged: scheduleRefresh,
    onDone: async () => {
      try {
        await sessions.reloadSnapshot()
        await sessions.refreshList()
        await loadAdvice()
      } catch (error) {
        ElMessage.error(error.message)
      }
    }
  }
}

onMounted(async () => {
  try {
    const response = await fetch('/emr_template.html', { cache: 'no-cache' })
    templateHtml.value = response.ok ? await response.text() : ''
  } catch {
    templateHtml.value = ''
  }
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
    await loadAdvice()
    run.reset()
    // 打开时若后端仍在生成，直接挂上进行中的这一轮，不轮询
    if (sessions.snapshot?.busy) await run.attach(sessionId, runHooks())
  } catch (error) {
    ElMessage.error(error.message)
  }
}

async function send(text) {
  if (!sessions.currentId) return
  await run.send(sessions.currentId, text, runHooks())
}

async function addEvidence(atomIds) {
  try {
    sessions.snapshot = await patchEvidence(sessions.currentId, {
      add: atomIds.map((atom_id) => ({ atom_id, confidence: 1.0 }))
    })
  } catch (error) {
    ElMessage.error(error.message)
  }
}

function openGraph() {
  if (!sessions.currentId) return
  router.push({ name: 'graph', query: { session_id: sessions.currentId } })
}

function askForEmr() {
  send('请生成病历')
}

async function loadAdvice() {
  if (!sessions.currentId) return
  try {
    advice.value = await getAdvice(sessions.currentId)
  } catch {
    advice.value = null
  }
}

async function openScale() {
  if (!sessions.currentId) return
  try {
    sessionScale.value = await getScale(sessions.currentId)
    scaleOpen.value = true
  } catch (error) {
    ElMessage.error(error.message)
  }
}

async function submitSessionScale(answers) {
  try {
    await postScale(sessions.currentId, answers)
    scaleOpen.value = false
    ElMessage.success('量表已保存')
  } catch (error) {
    ElMessage.error(error.message)
  }
}

function onEmrSaved(view) {
  sessions.snapshot = view
}

async function handlePulseReport(report) {
  try {
    const view = await postModality(sessions.currentId, { kind: 'pulse', report })
    sessions.snapshot = view
    unmapped.value = view.unmapped || []
    pulseOpen.value = false
  } catch (error) {
    ElMessage.error(error.message)
  }
}

async function removeEvidence(atomId) {
  try {
    sessions.snapshot = await patchEvidence(sessions.currentId, {
      remove: [{ atom_id: atomId, reason: '医生删除' }]
    })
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

.visit-tools { position: absolute; top: 8px; right: 16px; z-index: 2; }
.workspace { position: relative; }
.empty {
  margin: auto;
  text-align: center;
  color: var(--muted);
  font-size: 13px;
  line-height: 1.8;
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

.chat {
  flex: 0 0 52%;
  border-right: 1px solid var(--line);
}

.panel {
  flex: 1;
  min-width: 0;
}

.muted {
  color: var(--muted);
  font-size: 12px;
}
</style>
