<template>
  <div class="workspace">
    <SessionList @select="select" />

    <main class="main">
      <div v-if="!sessions.currentId" class="empty">
        <p>选择左侧会话开始对话，或点 + 添加会话</p>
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
        <InferencePanel
          class="panel"
          :snapshot="sessions.snapshot"
          :initial-tab="route.query.tab || 'evidence'"
          :patient-name="patientName"
          @back-patient="$router.push({ name: 'patient-detail', params: { id: patientId } })"
          @open-scale="openScale"
        >
          <template #evidence>
            <EvidenceTab
              :evidence="sessions.snapshot?.evidence || []"
              :mentions="sessions.snapshot?.other_mentions || []"
              :unmapped="unmapped"
              :tongue-available="capabilities.tongueReady"
              @add="addEvidence"
              @remove="removeEvidence"
              @connect-pulse="pulseOpen = true"
              @open-graph="openGraph"
              @open-tongue="tongueOpen = true"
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

    <el-drawer v-model="pulseOpen" title="脉象仪" size="560px">
      <PulseConnect @report="handlePulseReport" />
    </el-drawer>

    <el-drawer v-model="tongueOpen" title="舌象识别" size="520px">
      <TongueCapture
        v-if="sessions.currentId"
        :session-id="sessions.currentId"
        @done="onTongueDone"
      />
    </el-drawer>

    <el-drawer v-model="scaleOpen" title="疗效评估（44 题）" size="720px">
      <ScaleForm :initial="sessionScale?.scale" @submit="submitSessionScale" />
    </el-drawer>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import SessionList from '@/components/shell/SessionList.vue'
import { ElMessage } from 'element-plus'
import ChatPanel from '@/components/chat/ChatPanel.vue'
import InferencePanel from '@/components/panel/InferencePanel.vue'
import EvidenceTab from '@/components/panel/EvidenceTab.vue'
import { patchEvidence, postModality } from '@/api/sessions'
import PulseConnect from '@/components/inputs/PulseConnect.vue'
import TongueCapture from '@/components/inputs/TongueCapture.vue'
import EmrTab from '@/components/panel/EmrTab.vue'
import ScaleForm from '@/components/scale/ScaleForm.vue'
import { getScale, submitScale as postScale } from '@/api/scales'
import { getAdvice } from '@/api/review'
import AdvicePanel from '@/components/review/AdvicePanel.vue'
import { useAuthStore } from '@/stores/auth'
import { useCapabilitiesStore } from '@/stores/capabilities'
import { useLlmStore } from '@/stores/llm'
import { useSessionsStore } from '@/stores/sessions'
import { useRunStore } from '@/stores/run'
import { sessionParams } from './sessions-route'

const sessions = useSessionsStore()
const router = useRouter()
const route = useRoute()
const run = useRunStore()
const auth = useAuthStore()
const capabilities = useCapabilitiesStore()
const llm = useLlmStore()
const unmapped = ref([])
const pulseOpen = ref(false)
const tongueOpen = ref(false)
const templateHtml = ref('')
const scaleOpen = ref(false)
const sessionScale = ref(null)
const advice = ref(null)

const currentItem = computed(() =>
  sessions.items.find((s) => s.session_id === sessions.currentId)
)
const patientId = computed(() => route.params.id || currentItem.value?.patient?.id || '')
const patientName = computed(() => currentItem.value?.patient?.name || '')

const currentTitle = computed(() =>
  currentItem.value?.patient?.name || currentItem.value?.title || '未命名会话'
)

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
    onError: (error) => {
      // 发送前可能还没拉到配置状态，服务端 503 兜底：直接把设置弹出来
      if (error?.code === 'llm_unavailable') promptLlmConfig()
    },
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

function promptLlmConfig() {
  ElMessage.warning('还没有可用的大模型 API，请先填写 Base URL、模型 ID 与 API Key')
  llm.open()
}

onMounted(async () => {
  llm.ensureLoaded()
  try {
    const response = await fetch('/emr_template.html', { cache: 'no-cache' })
    templateHtml.value = response.ok ? await response.text() : ''
  } catch {
    templateHtml.value = ''
  }
  try {
    if (!auth.user) await auth.loadMe()
    await sessions.refreshList()
    const { sid } = sessionParams(route)
    if (sid) {
      await select(sid)
    } else if (patientId.value) {
      // 旧路由没有 sid 时选该患者最近一个未完成的会话；没有就留空态
      const mine = sessions.items.filter(
        (item) => item.patient?.id === patientId.value && item.stage !== 'completed'
      )
      if (mine.length) await select(mine[0].session_id)
    }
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
  if (sessions.snapshot?.frozen) {
    ElMessage.warning('会话已中断或结束，请新建会话')
    return
  }
  // 没配模型就别把消息发出去：否则用户看到的是一个空回合 + 一句报错
  if (!llm.configured) {
    promptLlmConfig()
    return
  }
  await run.send(sessions.currentId, text, runHooks())
  if (run.run.errorCode === 'llm_unavailable') promptLlmConfig()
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

function onTongueDone(view) {
  sessions.snapshot = view
  tongueOpen.value = false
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
