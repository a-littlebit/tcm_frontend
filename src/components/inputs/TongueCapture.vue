<template>
  <div class="tongue">
    <template v-if="!payload">
      <el-upload
        drag
        :auto-upload="false"
        :show-file-list="false"
        :disabled="loading"
        accept="image/jpeg,image/png,image/webp,image/bmp"
        :on-change="onFile"
      >
        <div class="drop">
          <p class="drop-title">把舌象照片拖到这里，或点击选择</p>
          <p class="muted">JPG / PNG / WebP，正对舌面、自然光、不逆光</p>
        </div>
      </el-upload>

      <div v-if="previewUrl" class="preview">
        <img :src="previewUrl" alt="舌象预览" />
        <el-button type="primary" :loading="loading" @click="analyze">开始识别</el-button>
      </div>
      <p v-if="error" class="warn">{{ error }}</p>
    </template>

    <template v-else>
      <div class="quality" :class="payload.quality?.level">
        <b>{{ qualityLabel(payload.quality?.level) }}</b>
        <span v-for="issue in payload.quality?.issues || []" :key="issue.message">
          · {{ issue.message }}
        </span>
      </div>

      <section class="block">
        <h4>检出<span class="count">{{ summary.counts.present }}</span></h4>
        <p v-if="!summary.present.length" class="muted">未检出舌象原子</p>
        <div v-for="atom in summary.present" :key="atom.atom_id" class="row">
          <span>{{ atom.name }}</span>
          <span class="conf">{{ percent(atom.confidence) }}</span>
        </div>
      </section>

      <details v-if="summary.absent.length" class="fold">
        <summary>未见 {{ summary.counts.absent }} 项</summary>
        <p class="muted">{{ summary.absent.join('、') }}</p>
      </details>

      <details v-if="summary.notAssessed.length" class="fold">
        <summary>未评估 {{ summary.counts.notAssessed }} 项</summary>
        <p class="muted">{{ summary.notAssessed.join('、') }}</p>
      </details>

      <p class="meta">
        指纹 {{ shortSha(payload.image?.sha256) }}
        · {{ payload.image?.width }}×{{ payload.image?.height }}
        · {{ payload.elapsed_ms }}ms
      </p>

      <div class="actions">
        <el-button @click="reset">重新选择</el-button>
        <el-button
          v-if="payload.quality?.level !== 'reject'"
          type="primary"
          :loading="writing"
          @click="write"
        >{{ failed ? '重试写入' : '写入证据' }}</el-button>
      </div>
      <p v-if="error" class="warn">{{ error }}</p>
      <p class="muted hint">写入后可在证据列表逐条删除。</p>
    </template>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { analyzeTongue } from '@/api/tongue'
import { postModality } from '@/api/sessions'
import { useCatalogStore } from '@/stores/catalog'
import { qualityLabel, shortSha, summarize } from '@/lib/tongue/summary'

const props = defineProps({ sessionId: { type: String, required: true } })
const emit = defineEmits(['done'])

const catalog = useCatalogStore()
const file = ref(null)
const previewUrl = ref('')
const payload = ref(null)
const loading = ref(false)
const writing = ref(false)
const failed = ref(false)
const error = ref('')

const summary = computed(() => summarize(payload.value, catalog.byId))
const percent = (value) => (value == null ? '—' : `${Math.round(value * 100)}%`)

function releasePreview() {
  if (previewUrl.value) URL.revokeObjectURL(previewUrl.value)
  previewUrl.value = ''
}

function onFile(uploadFile) {
  const raw = uploadFile?.raw
  if (!raw) return
  if (raw.size > 15 * 1024 * 1024) {
    error.value = '图片超过 15MB，请压缩或重拍'
    return
  }
  error.value = ''
  failed.value = false
  payload.value = null
  file.value = raw
  releasePreview()
  previewUrl.value = URL.createObjectURL(raw)
}

async function analyze() {
  if (!file.value) return
  loading.value = true
  error.value = ''
  try {
    payload.value = await analyzeTongue(file.value)
    catalog.ensureLoaded().catch(() => {})
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
}

async function write() {
  writing.value = true
  error.value = ''
  try {
    const view = await postModality(props.sessionId, {
      kind: 'tongue',
      payload: payload.value
    })
    failed.value = false
    ElMessage.success('舌象原子已写入')
    emit('done', view)
  } catch (e) {
    failed.value = true
    error.value = e.message
  } finally {
    writing.value = false
  }
}

function reset() {
  payload.value = null
  failed.value = false
  error.value = ''
  file.value = null
  releasePreview()
}

onBeforeUnmount(releasePreview)
</script>

<style scoped>
.tongue { font-size: 13px; }
.drop { padding: 18px 12px; }
.drop-title { margin: 0 0 6px; font-size: 14px; }
.muted { color: var(--muted); }
.preview { display: grid; gap: 10px; justify-items: center; margin-top: 12px; }
.preview img {
  max-width: 100%;
  max-height: 280px;
  border-radius: 8px;
  border: 1px solid var(--line);
}
.quality {
  display: grid;
  gap: 2px;
  padding: 8px 10px;
  border-radius: 8px;
  margin-bottom: 12px;
  font-size: 12px;
}
.quality.ok { background: #e8f3e3; color: #3f6b36; }
.quality.warn { background: #fdf7e6; color: #8a6412; }
.quality.reject { background: #fbe9e7; color: #9c3b2f; }
.block { margin-bottom: 12px; }
h4 { margin: 0 0 6px; font-size: 12px; color: var(--muted); font-weight: 500; }
.count { margin-left: 6px; color: #b5afa3; }
.row {
  display: flex;
  justify-content: space-between;
  padding: 3px 0;
  border-bottom: 1px dashed var(--line);
}
.conf { color: var(--muted); }
.fold {
  border: 1px solid var(--line);
  border-radius: 8px;
  padding: 6px 10px;
  margin-bottom: 8px;
}
.fold summary { cursor: pointer; color: var(--muted); }
.fold summary::marker { color: var(--brand); }
.fold p { margin: 6px 0 0; line-height: 1.7; }
.meta { color: var(--muted); font-size: 11px; margin: 8px 0 12px; }
.actions { display: flex; gap: 8px; }
.warn { color: #a36a00; font-size: 12px; margin-top: 8px; }
.hint { margin-top: 8px; font-size: 11px; }
</style>
