<template>
  <form class="composer" @submit.prevent="send">
    <textarea
      v-model="text"
      rows="3"
      placeholder="描述患者的症状，Enter 发送，Shift+Enter 换行"
      :disabled="disabled"
      @keydown.enter.exact.prevent="send"
    />
    <div class="bar">
      <span class="hint">{{ composerHint({ frozen, busy: disabled }) }}</span>
      <button type="submit" :disabled="disabled || !text.trim()">发送</button>
    </div>
  </form>
</template>

<script setup>
import { ref } from 'vue'
import { composerHint } from './composer-state'

defineProps({ disabled: Boolean, frozen: Boolean })
const emit = defineEmits(['submit'])

const text = ref('')

function send() {
  const value = text.value.trim()
  if (!value) return
  emit('submit', value)
  text.value = ''
}
</script>

<style scoped>
.composer {
  display: grid;
  gap: 8px;
  padding: 12px;
  border-top: 1px solid var(--line);
  background: var(--panel);
}

textarea {
  resize: none;
  padding: 10px 12px;
  border: 1px solid var(--line);
  border-radius: 8px;
  font-size: 13px;
  font-family: inherit;
}

.bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.hint {
  font-size: 11px;
  color: var(--muted);
}

button {
  padding: 6px 16px;
  border: none;
  border-radius: 8px;
  background: var(--brand);
  color: #fff;
  cursor: pointer;
  font-family: inherit;
}

button:disabled {
  background: #c9c4b8;
  cursor: not-allowed;
}
</style>
