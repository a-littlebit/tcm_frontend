<template>
  <div>
    <div class="bar">
      <span>已完成 {{ answeredCount }} / 44</span>
      <el-progress :percentage="percent" :show-text="false" style="width: 240px" />
    </div>
    <div v-for="group in definition.domains" :key="group.key" class="domain">
      <h4>{{ group.title }}</h4>
      <div v-for="question in questionsOf(group)" :key="question.id" class="question">
        <div class="text">{{ question.id }}. {{ question.text }}</div>
        <el-radio-group v-model="answers[String(question.id)]" size="small">
          <el-radio
            v-for="option in question.options"
            :key="option.value"
            :value="option.value"
          >{{ option.label }}</el-radio>
        </el-radio-group>
      </div>
    </div>
    <el-button
      type="primary"
      :disabled="answeredCount < 44"
      @click="$emit('submit', answers)"
    >提交评估</el-button>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { getEffectivenessDefinition } from '@/api/scales'

const props = defineProps({ initial: { type: Object, default: null } })
defineEmits(['submit'])

const definition = ref({ domains: [], questions: [] })
const answers = ref({ ...(props.initial?.answers || {}) })

const answeredCount = computed(() => Object.keys(answers.value).length)
const percent = computed(() => Math.round((answeredCount.value / 44) * 100))

function questionsOf(group) {
  const ids = new Set(group.factors.flatMap((f) => f.question_ids))
  return definition.value.questions.filter((q) => ids.has(q.id))
}

onMounted(async () => {
  definition.value = await getEffectivenessDefinition()
})
</script>

<style scoped>
.bar {
  display: flex; align-items: center; gap: 12px;
  font-size: 12px; color: var(--muted); margin-bottom: 12px;
}
.domain { margin: 14px 0; }
h4 { font-size: 13px; color: var(--brand); margin: 0 0 6px; }
.question { padding: 8px 0; border-bottom: 1px solid var(--line); }
.text { font-size: 13px; margin-bottom: 4px; }
</style>
