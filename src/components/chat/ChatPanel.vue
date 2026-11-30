<template>
  <section class="chat">
    <header class="head">
      <span>{{ title }}</span>
      <span class="stage">{{ stageLabel }}</span>
    </header>

    <div ref="scroller" class="messages">
      <MessageBubble
        v-for="(message, index) in shownMessages"
        :key="`saved-${index}`"
        :role="message.role"
        :message="message"
      />

      <MessageBubble
        v-for="message in pending"
        :key="message.key"
        :role="message.role"
        :message="message"
        :tools="message.tools"
        :temp="message.temp"
      />

      <p v-if="run.error" class="error">{{ run.error }}</p>
      <p v-if="!shownMessages.length && !pending.length && run.status !== 'streaming'" class="muted">
        还没有对话。描述患者的主诉即可开始，例如「胃脘痞满，遇冷加重」。
      </p>
    </div>

    <Composer
      :disabled="composerDisabled({ frozen: Boolean(snapshot?.frozen), busy: busy || run.status === 'streaming' })"
      :frozen="Boolean(snapshot?.frozen)"
      @submit="send"
    />
  </section>
</template>

<script setup>
import { computed, nextTick, ref, watch } from 'vue'
import MessageBubble from './MessageBubble.vue'
import Composer from './Composer.vue'
import { pendingFromRun, visibleMessages } from './pending'
import { composerDisabled } from './composer-state'

const props = defineProps({
  snapshot: { type: Object, default: null },
  run: { type: Object, required: true },
  busy: { type: Boolean, default: false },
  title: { type: String, default: '' }
})
const emit = defineEmits(['send'])

const STAGE_TEXT = {
  created: '待录入',
  normalized: '已录入',
  awaiting_followup: '待补充',
  diagnosed: '已辨证',
  formulated: '已出方',
  completed: '已结束',
  halted: '已中断'
}

const scroller = ref(null)
const draft = ref('')
// 本轮开始前的快照消息数：生成期间后端会实时写入带 tool_calls 的 AI 消息，
// 若与 pending 气泡同时渲染，工具卡会出现两遍。
const baseline = ref(null)
const messages = computed(() => props.snapshot?.messages || [])
const running = computed(() => props.run.status === 'streaming' || props.run.status === 'error')
const shownMessages = computed(() => visibleMessages(messages.value, baseline.value, running.value))
const pending = computed(() => pendingFromRun(props.run, draft.value))
const stageLabel = computed(() => STAGE_TEXT[props.snapshot?.stage] || '')

watch(
  () => [shownMessages.value.length, pending.value.length, props.run.text, props.run.tools.length],
  async () => {
    await nextTick()
    if (scroller.value) scroller.value.scrollTop = scroller.value.scrollHeight
  }
)

watch(
  () => props.run.status,
  (status) => {
    if (status === 'done') draft.value = ''
    // attach 到进行中的一轮时没有经过 send()，在这里补基线
    if (status === 'streaming' && baseline.value === null) {
      baseline.value = messages.value.length
    }
  },
  { immediate: true }
)

function send(text) {
  baseline.value = messages.value.length
  draft.value = text
  emit('send', text)
}
</script>

<style scoped>
.chat {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
  background: #faf8f4;
}

.head {
  display: flex;
  justify-content: space-between;
  padding: 10px 14px;
  border-bottom: 1px solid var(--line);
  font-size: 13px;
  background: var(--panel);
}

.stage {
  font-size: 11px;
  color: var(--muted);
}

.messages {
  flex: 1;
  overflow-y: auto;
  padding: 14px;
}

.error {
  font-size: 12px;
  color: var(--warn);
}

.muted {
  font-size: 12px;
  color: var(--muted);
  line-height: 1.7;
}
</style>
