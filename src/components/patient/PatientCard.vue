<template>
  <button class="card" @click="$emit('select', patient.id)">
    <div class="row">
      <strong class="name">{{ patient.name }}</strong>
      <span class="meta">{{ patient.gender || '—' }} · {{ patient.age ?? '—' }} 岁</span>
      <span class="chevron">›</span>
    </div>
    <div class="line">
      <span v-if="patient.past_history" class="tag">既往：{{ patient.past_history }}</span>
      <span v-if="patient.allergy" class="tag warn">过敏：{{ patient.allergy }}</span>
      <span v-if="!patient.past_history && !patient.allergy" class="muted">无既往史/过敏史</span>
    </div>
    <div class="line small">
      <template v-if="patient.last_visit">
        <span>最近就诊 {{ shortDate(patient.last_visit) }}</span>
        <span v-if="patient.last_scale_total !== null && patient.last_scale_total !== undefined">
          量表 {{ patient.last_scale_total }} 分
        </span>
        <span>共 {{ patient.visit_count }} 次</span>
      </template>
      <span v-else class="muted">尚无就诊记录</span>
    </div>
  </button>
</template>

<script setup>
defineProps({ patient: { type: Object, required: true } })
defineEmits(['select'])

function shortDate(value) {
  return String(value).slice(0, 10)
}
</script>

<style scoped>
.card {
  width: 100%;
  text-align: left;
  display: block;
  padding: 14px 16px;
  margin-bottom: 8px;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: var(--panel);
  cursor: pointer;
  font-family: inherit;
  color: var(--text);
}
.card:hover { border-color: var(--brand); }
.row { display: flex; align-items: baseline; gap: 10px; }
.name { font-size: 15px; }
.meta { font-size: 12px; color: var(--muted); }
.chevron { margin-left: auto; font-size: 18px; color: var(--muted); }
.line { margin-top: 6px; display: flex; gap: 8px; flex-wrap: wrap; font-size: 12px; }
.line.small { color: var(--muted); }
.tag { padding: 1px 7px; border-radius: 8px; background: #eef3ea; color: var(--brand); }
.tag.warn { background: #fdf0e6; color: #9a5b1e; }
.muted { color: var(--muted); }
</style>
