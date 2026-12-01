<template>
  <el-dialog
    v-model="visible"
    title="大模型 API 设置"
    width="460px"
    :close-on-click-modal="false"
  >
    <el-alert
      v-if="llm.source === 'env'"
      type="success"
      :closable="false"
      show-icon
      class="tip"
      title="当前使用服务端默认模型"
      :description="`${status.model || '未标注模型'}${status.base_url ? ' · ' + status.base_url : ''}`"
    />
    <el-alert
      v-else-if="llm.source === 'custom'"
      type="info"
      :closable="false"
      show-icon
      class="tip"
      title="当前使用你自定义的模型"
      :description="`${status.model}${status.api_key_hint ? ' · Key ' + status.api_key_hint : ''}`"
    />
    <el-alert
      v-else
      type="warning"
      :closable="false"
      show-icon
      class="tip"
      title="还没有配置大模型"
      description="填写 OpenAI 兼容端点的地址、模型 ID 和 API Key 后即可开始对话。"
    />

    <el-form label-position="top" class="form" @submit.prevent>
      <el-form-item label="Base URL" required>
        <el-input
          v-model="form.base_url"
          placeholder="https://api.example.com/v1"
          clearable
        />
      </el-form-item>
      <el-form-item label="模型 ID" required>
        <el-input v-model="form.model" placeholder="如 qwen-plus / gpt-4o-mini" clearable />
      </el-form-item>
      <el-form-item :label="llm.isCustom ? 'API Key（留空沿用已保存的 Key）' : 'API Key'" :required="!llm.isCustom">
        <el-input
          v-model="form.api_key"
          type="password"
          show-password
          :placeholder="llm.isCustom ? '不修改就留空' : 'sk-...'"
          autocomplete="off"
        />
        <p class="hint">
          不同账号密钥互相隔离，仅用于代你调用该端点，不会回显。
        </p>
      </el-form-item>
    </el-form>

    <template #footer>
      <div class="footer">
        <el-button
          v-if="llm.isCustom"
          type="danger"
          plain
          :loading="clearing"
          @click="reset"
        >
          恢复默认
        </el-button>
        <span class="grow" />
        <el-button @click="visible = false">取消</el-button>
        <el-button
          type="primary"
          :loading="saving"
          :disabled="!canSave"
          @click="submit"
        >
          保存
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { useLlmStore } from '@/stores/llm'

const llm = useLlmStore()
const saving = ref(false)
const clearing = ref(false)

const status = computed(() => llm.status)
const form = reactive({ base_url: '', model: '', api_key: '' })

// 缺 Base URL 存进去，后端只会拿默认 OpenAI 端点去连，表现为长时间无响应。
// 这里直接禁用保存，别让半套配置落库。
const canSave = computed(
  () =>
    Boolean(form.base_url.trim()) &&
    Boolean(form.model.trim()) &&
    (llm.isCustom || Boolean(form.api_key.trim()))
)

const visible = computed({
  get: () => llm.dialogOpen,
  set: (value) => {
    if (value) llm.open()
    else llm.close()
  }
})

// 打开时用当前配置回填；Key 永远不回填，只提示是否已保存
watch(
  () => llm.dialogOpen,
  async (open) => {
    if (!open) return
    form.api_key = ''
    form.base_url = llm.status.base_url || ''
    form.model = llm.status.model || ''
    try {
      await llm.load()
      form.base_url = llm.status.base_url || form.base_url
      form.model = llm.status.model || form.model
    } catch (error) {
      ElMessage.error(error.message)
    }
  }
)

async function submit() {
  if (!form.base_url.trim() || !form.model.trim()) {
    ElMessage.warning('请填写 Base URL 与模型 ID')
    return
  }
  if (!llm.isCustom && !form.api_key.trim()) {
    ElMessage.warning('首次配置需要填写 API Key')
    return
  }
  saving.value = true
  try {
    await llm.save({
      base_url: form.base_url.trim(),
      model: form.model.trim(),
      api_key: form.api_key.trim()
    })
    ElMessage.success('已保存，下一轮对话生效')
    llm.close()
  } catch (error) {
    ElMessage.error(error.message)
  } finally {
    saving.value = false
  }
}

async function reset() {
  clearing.value = true
  try {
    await llm.clear()
    ElMessage.success(llm.configured ? '已恢复服务端默认模型' : '已清空自定义配置')
    llm.close()
  } catch (error) {
    ElMessage.error(error.message)
  } finally {
    clearing.value = false
  }
}
</script>

<style scoped>
.tip {
  margin-bottom: 12px;
}

.hint {
  font-size: 11px;
  color: var(--muted);
  margin: 4px 0 0;
}

.footer {
  display: flex;
  align-items: center;
  gap: 8px;
}

.grow {
  flex: 1;
}
</style>
