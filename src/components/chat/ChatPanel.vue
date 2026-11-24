<template>
  <section class="chat">
    <header class="head">
      <span>{{ title }}</span>
      <span class="stage">{{ stageLabel }}</span>
    </header>

    <div ref="scroller" class="messages">
      <MessageBubble
        v-for="(message, index) in messages"
        :key="index"
        :role="message.role"
        :message="message"
      />

      <div v-if="run.status === 'streaming'" class="live">
        <div v-if="run.text" class="bubble" v-html="renderedLive" />
        <ToolCallRow
          v-for="(call, index) in run.tools"
          :key="`live-${index}`"
          :call="call"
        />
        <p v-if="!run.text && !run.tools.length" class="thinking">正在思考…</p>
      </div>

      <p v-if="run.error" class="error">{{ run.error }}</p>
      <p v-if="!messages.length && run.status !== 'streaming'" class="muted">
        还没有对话。描述患者的主诉即可开始，例如「胃脘痞满，遇冷加重」。
      </p>
    </div>

    <Composer :disabled="run.status === 'streaming' || busy" @submit="send" />
  </section>
</template>

<script setup>
import { computed, nextTick, ref, watch } from 'vue'
import { marked } from 'marked'
import MessageBubble from './MessageBubble.vue'
import ToolCallRow from './ToolCallRow.vue'
import Composer from './Composer.vue'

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
const messages = computed(() => props.snapshot?.messages || [])
const stageLabel = computed(() => STAGE_TEXT[props.snapshot?.stage] || '')
const renderedLive = computed(() => marked.parse(props.run.text || ''))

watch(
  () => [messages.value.length, props.run.text, props.run.tools.length],
  async () => {
    await nextTick()
    if (scroller.value) scroller.value.scrollTop = scroller.value.scrollHeight
  }
)

function send(text) {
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

.live {
  margin-bottom: 10px;
}

.thinking {
  font-size: 12px;
  color: var(--muted);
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
