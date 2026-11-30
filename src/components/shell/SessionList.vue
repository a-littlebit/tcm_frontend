<template>
  <aside class="list">
    <header>
      <span>本次就诊 · 历史会话 {{ total }}</span>
      <button @click="addSession">+ 添加会话</button>
    </header>
    <div v-if="!items.length" class="empty">暂无会话，回患者详情新建就诊</div>
    <button
      v-for="item in items"
      :key="item.session_id"
      class="row"
      :class="{ active: item.session_id === currentId }"
      @click="$emit('select', item.session_id)"
    >
      <div class="title">
        {{ item.patient?.name || item.title || '未命名' }}
        <em v-if="item.has_emr">病历</em>
      </div>
      <div class="meta">
        <span class="stage" :class="item.stage">{{ stageLabel(item.stage) }}</span>
        <span>{{ relative(item.updated_at) }}</span>
      </div>
      <div class="last">{{ item.last_message || '（还没有对话）' }}</div>
    </button>
  </aside>
</template>

<script setup>
import { storeToRefs } from 'pinia'
import { useRouter } from 'vue-router'
import { useSessionsStore } from '@/stores/sessions'

defineEmits(['select'])

const store = useSessionsStore()
const router = useRouter()
const { items, total, currentId } = storeToRefs(store)

function addSession() {
  router.push({ name: 'patients' })
}

const STAGE_TEXT = {
  created: '待录入',
  normalized: '已录入',
  awaiting_followup: '待补充',
  diagnosed: '已辨证',
  formulated: '已出方',
  completed: '已结束',
  halted: '已中断'
}

const stageLabel = (stage) => STAGE_TEXT[stage] || stage

function relative(value) {
  if (!value) return ''
  const diff = Date.now() - new Date(value).getTime()
  const minutes = Math.round(diff / 60000)
  if (minutes < 1) return '刚刚'
  if (minutes < 60) return `${minutes} 分钟前`
  if (minutes < 1440) return `${Math.round(minutes / 60)} 小时前`
  return new Date(value).toLocaleDateString('zh-CN')
}
</script>

<style scoped>
.list {
  width: 240px;
  display: flex;
  flex-direction: column;
  overflow-y: auto;
  background: var(--panel);
  border-right: 1px solid var(--line);
  flex-shrink: 0;
}

header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  font-size: 12px;
  color: var(--muted);
  border-bottom: 1px solid var(--line);
}

header button {
  border: 1px solid var(--line);
  background: #fff;
  border-radius: 6px;
  padding: 4px 8px;
  font-size: 12px;
  cursor: pointer;
  color: var(--brand);
  font-family: inherit;
}

.row {
  display: grid;
  gap: 4px;
  padding: 10px 12px;
  text-align: left;
  background: none;
  border: none;
  border-bottom: 1px solid var(--line);
  cursor: pointer;
  font-family: inherit;
}

.row.active {
  background: #eef3ea;
}

.title {
  font-size: 13px;
  color: var(--text);
  display: flex;
  gap: 6px;
  align-items: center;
}

.title em {
  font-style: normal;
  font-size: 10px;
  color: var(--brand);
  border: 1px solid var(--brand);
  border-radius: 4px;
  padding: 0 3px;
}

.meta {
  display: flex;
  gap: 8px;
  font-size: 11px;
  color: var(--muted);
}

.stage {
  padding: 0 4px;
  border-radius: 4px;
  background: #efeae0;
}

.stage.formulated,
.stage.completed {
  background: #e3efdc;
  color: #3f6b36;
}

.stage.halted {
  background: #f7dcdc;
  color: var(--warn);
}

.last {
  font-size: 11px;
  color: var(--muted);
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.empty {
  padding: 24px 12px;
  font-size: 12px;
  color: var(--muted);
  line-height: 1.7;
}
</style>
