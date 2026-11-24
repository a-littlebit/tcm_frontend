<template>
  <div class="tab">
    <template v-if="emr">
      <div class="actions">
        <el-button size="small" @click="toggleEdit">
          {{ editing ? '取消编辑' : '编辑' }}
        </el-button>
        <el-button
          v-if="editing"
          size="small"
          type="primary"
          :loading="saving"
          @click="save"
        >
          保存
        </el-button>
        <el-dropdown @command="download">
          <el-button size="small">
            下载<el-icon class="el-icon--right"><arrow-down /></el-icon>
          </el-button>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="doc">Word（.doc）</el-dropdown-item>
              <el-dropdown-item command="md">Markdown（.md）</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
        <span class="stamp">{{ stamp }}</span>
      </div>

      <div v-if="editing" class="form">
        <label v-for="field in fields" :key="field.key">
          <span>{{ field.label }}</span>
          <el-input v-model="draft[field.key]" type="textarea" :rows="field.rows" />
        </label>
      </div>

      <iframe v-else class="preview" :srcdoc="html" />
    </template>

    <div v-else class="empty">
      <p>本次会话还没有病历。</p>
      <el-button size="small" type="primary" @click="$emit('ask')">
        让助理生成病历
      </el-button>
      <p class="hint">也可以在对话里直接说「生成病历」。</p>
    </div>
  </div>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { ArrowDown } from '@element-plus/icons-vue'
import { patchEmr } from '@/api/sessions'
import {
  buildBindObject,
  downloadBlob,
  emrMarkdown,
  renderBindHtml
} from '@/lib/emr-template'

const props = defineProps({
  emr: { type: Object, default: null },
  patient: { type: Object, default: null },
  doctor: { type: Object, default: null },
  templateHtml: { type: String, default: '' },
  sessionId: { type: String, default: '' }
})
const emit = defineEmits(['ask', 'saved'])

const editing = ref(false)
const saving = ref(false)
const draft = reactive({})

const fields = [
  { key: 'chief_complaint', label: '主诉', rows: 2 },
  { key: 'present_illness', label: '现病史', rows: 3 },
  { key: 'diagnosis', label: '诊断', rows: 2 },
  { key: 'treatment_principle', label: '治法', rows: 2 },
  { key: 'prescription', label: '处方', rows: 3 },
  { key: 'advice', label: '医嘱', rows: 2 }
]

const bind = computed(() =>
  buildBindObject(props.emr, props.patient, props.doctor)
)
const html = computed(() => renderBindHtml(props.templateHtml, bind.value))
const stamp = computed(() => {
  if (!props.emr) return ''
  const when = String(props.emr.edited_at || props.emr.generated_at || '')
    .slice(0, 16)
    .replace('T', ' ')
  return props.emr.edited_at ? `已修改 ${when}` : `生成于 ${when}`
})

function startEdit() {
  for (const field of fields) draft[field.key] = props.emr[field.key] || ''
  editing.value = true
}

function toggleEdit() {
  if (editing.value) editing.value = false
  else startEdit()
}

async function save() {
  saving.value = true
  try {
    const view = await patchEmr(props.sessionId, { ...draft })
    emit('saved', view)
    editing.value = false
    ElMessage.success('病历已保存')
  } catch (error) {
    ElMessage.error(error.message)
  } finally {
    saving.value = false
  }
}

function download(format) {
  const stampText = new Date().toISOString().slice(0, 10)
  if (format === 'md') {
    downloadBlob(
      emrMarkdown(props.emr, props.patient, props.doctor),
      `病历_${stampText}.md`,
      'text/markdown;charset=utf-8'
    )
    return
  }
  downloadBlob(html.value, `病历_${stampText}.doc`, 'application/msword;charset=utf-8')
}
</script>

<style scoped>
.tab {
  font-size: 12px;
}

.actions {
  display: flex;
  gap: 8px;
  align-items: center;
  margin-bottom: 8px;
}

.stamp {
  margin-left: auto;
  font-size: 11px;
  color: var(--muted);
}

.preview {
  width: 100%;
  height: 460px;
  border: 1px solid var(--line);
  border-radius: 8px;
  background: #fff;
}

.form {
  display: grid;
  gap: 8px;
}

.form label {
  display: grid;
  gap: 4px;
}

.form span {
  font-size: 11px;
  color: var(--muted);
}

.empty {
  text-align: center;
  padding: 32px 12px;
  color: var(--muted);
}

.hint {
  font-size: 11px;
  margin-top: 8px;
}
</style>
