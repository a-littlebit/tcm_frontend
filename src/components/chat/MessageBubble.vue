<template>
  <div class="bubble" :class="[role, { temp }]">
    <div class="who">
      {{ role === 'user' ? '医生' : '助理' }}
      <span v-if="temp && role === 'assistant'" class="generating">生成中</span>
    </div>
    <div v-if="hasContent" class="text" v-html="rendered" />
    <ToolCallRow
      v-for="(call, index) in storedTools"
      :key="`stored-${index}`"
      :call="toCall(call)"
    />
    <ToolCallRow
      v-for="(call, index) in tools"
      :key="`pending-${index}`"
      :call="call"
    />
    <p v-if="temp && role === 'assistant' && !hasContent && !tools.length" class="thinking">
      正在思考…
    </p>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { marked } from 'marked'
import ToolCallRow from './ToolCallRow.vue'

const props = defineProps({
  role: { type: String, required: true },
  message: { type: Object, required: true },
  tools: { type: Array, default: () => [] },
  temp: { type: Boolean, default: false }
})

const storedTools = computed(() => props.message.tool_calls || [])
const hasContent = computed(() => Boolean(props.message.content || props.message.text))
const rendered = computed(() => marked.parse(props.message.content || props.message.text || ''))

function toCall(call) {
  return {
    name: call.name,
    argsSummary: call.args || '',
    summary: call.result || '',
    status: call.ok === false ? 'error' : 'ok'
  }
}
</script>

<style scoped>
.bubble {
  padding: 10px 12px;
  border-radius: 10px;
  margin-bottom: 10px;
  background: var(--panel);
  border: 1px solid var(--line);
  font-size: 13px;
}

.bubble.user {
  background: #eef3ea;
  border-color: #dce7d5;
}

.bubble.temp {
  border-style: dashed;
}

.who {
  font-size: 11px;
  color: var(--muted);
  margin-bottom: 4px;
}

.generating {
  margin-left: 8px;
  color: var(--warn);
}

.thinking {
  margin: 0;
  font-size: 12px;
  color: var(--muted);
}

.text :deep(p) {
  margin: 0 0 6px;
  line-height: 1.7;
}

.text :deep(ul) {
  margin: 0 0 6px;
  padding-left: 18px;
}
</style>
