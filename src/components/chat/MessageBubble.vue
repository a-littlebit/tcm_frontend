<template>
  <div class="bubble" :class="role">
    <div class="who">{{ role === 'user' ? '医生' : '助理' }}</div>
    <div v-if="message.content" class="text" v-html="rendered" />
    <ToolCallRow
      v-for="(call, index) in message.tool_calls || []"
      :key="index"
      :call="toCall(call)"
    />
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { marked } from 'marked'
import ToolCallRow from './ToolCallRow.vue'

const props = defineProps({
  role: { type: String, required: true },
  message: { type: Object, required: true }
})

const rendered = computed(() => marked.parse(props.message.content || ''))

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

.who {
  font-size: 11px;
  color: var(--muted);
  margin-bottom: 4px;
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
