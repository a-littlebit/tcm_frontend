<template>
  <el-dialog
    :model-value="modelValue"
    :title="title"
    width="620px"
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <div class="picker">
      <div v-if="searchable" class="search">
        <el-input
          v-model="query"
          clearable
          placeholder="输入症状原话或关键词，如：心里一烦、胃那块就堵"
          maxlength="200"
        />
        <p v-if="searchMode" class="hint">含常驻修饰原子，未命中的项也会列出</p>
      </div>

      <div v-if="!searchMode" class="axes">
        <button
          v-for="axis in visibleAxes"
          :key="axis.axis"
          class="axis"
          :class="{ active: axis.axis === currentAxis }"
          @click="currentAxis = axis.axis"
        >
          {{ axis.axis }}
        </button>
      </div>

      <div class="body">
        <div v-if="!searchMode" class="categories">
          <button
            v-for="category in categories"
            :key="category.category"
            class="category"
            :class="{ active: category.category === currentCategory }"
            @click="currentCategory = category.category"
          >
            {{ category.category }}
          </button>
        </div>

        <div class="atoms" :class="{ wide: searchMode }">
          <label
            v-for="atom in visibleAtoms"
            :key="atom.atom_id"
            class="atom"
            :class="{ selected: selected.includes(atom.atom_id), result: searchMode }"
          >
            <input v-model="selected" type="checkbox" :value="atom.atom_id" />
            <span class="name">{{ atom.name }}</span>
            <span class="def">{{ atom.definition }}</span>
            <span v-if="searchMode" class="score">{{ formatScore(atom.score) }}</span>
          </label>
          <p v-if="searchError" class="error">{{ searchError }}</p>
          <p v-else-if="!visibleAtoms.length" class="muted">
            {{
              searchMode
                ? searching ? '搜索中…' : '没有匹配的症状原子'
                : '该分类下暂无原子'
            }}
          </p>
        </div>
      </div>
    </div>

    <template #footer>
      <el-button @click="$emit('update:modelValue', false)">取消</el-button>
      <el-button type="primary" :disabled="!selected.length" @click="confirm">
        添加 {{ selected.length }} 项
      </el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { useCatalogStore } from '@/stores/catalog'
import { searchAtoms } from '@/api/catalog'
import { formatScore, mergeCandidates } from '@/lib/catalog/search'

const props = defineProps({
  modelValue: Boolean,
  axis: { type: String, default: '' },
  title: { type: String, default: '选择原子' }
})
const emit = defineEmits(['update:modelValue', 'confirm'])

const catalog = useCatalogStore()
const searchable = computed(() => !props.axis || props.axis === '问诊')
const currentAxis = ref(props.axis || '问诊')
const currentCategory = ref('')
const selected = ref([])

const query = ref('')
const searching = ref(false)
const results = ref([])
const searchError = ref('')
const searchMode = computed(() => Boolean(query.value.trim()))
let timer = null
let controller = null
let seq = 0

const visibleAxes = computed(() =>
  props.axis ? catalog.axes.filter((item) => item.axis === props.axis) : catalog.axes
)

const categories = computed(() => {
  const target = catalog.axes.find((item) => item.axis === currentAxis.value)
  return (target && target.categories) || []
})

const browseAtoms = computed(() => {
  const target = categories.value.find((item) => item.category === currentCategory.value)
  return (target && target.atoms) || []
})

const visibleAtoms = computed(() =>
  searchMode.value ? mergeCandidates(results.value, catalog.byId) : browseAtoms.value
)

function cancelSearch() {
  clearTimeout(timer)
  timer = null
  if (controller) controller.abort()
  controller = null
  seq += 1
}

watch(query, (value) => {
  cancelSearch()
  const mine = seq
  if (!value.trim()) {
    results.value = []
    searchError.value = ''
    searching.value = false
    return
  }
  searching.value = true
  searchError.value = ''
  timer = setTimeout(async () => {
    controller = new AbortController()
    try {
      const data = await searchAtoms(value.trim(), 20, controller.signal)
      if (mine === seq) results.value = data.atoms || []
    } catch (error) {
      if (error.name === 'CanceledError' || error.code === 'ERR_CANCELED') return
      if (mine === seq) searchError.value = `搜索失败：${error.message}`
    } finally {
      if (mine === seq) searching.value = false
    }
  }, 300)
})

watch(
  () => props.modelValue,
  async (open) => {
    if (!open) {
      cancelSearch()
      query.value = ''
      results.value = []
      searchError.value = ''
      searching.value = false
      return
    }
    selected.value = []
    currentAxis.value = props.axis || '问诊'
    await catalog.ensureLoaded()
    currentCategory.value = categories.value[0]?.category || ''
  }
)

function confirm() {
  emit('confirm', [...selected.value])
  emit('update:modelValue', false)
}
</script>

<style scoped>
.picker {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  min-height: 300px;
}

.search {
  width: 100%;
}

.hint {
  margin: 6px 0 0;
  color: var(--muted);
  font-size: 11px;
}

.axes {
  display: grid;
  gap: 4px;
  width: 64px;
  align-content: start;
}

.axis,
.category {
  border: 1px solid var(--line);
  background: #fff;
  border-radius: 6px;
  padding: 6px 4px;
  font-size: 12px;
  cursor: pointer;
  font-family: inherit;
}

.axis.active,
.category.active {
  background: #eef3ea;
  border-color: var(--brand);
  color: var(--brand);
}

.body {
  flex: 1;
  display: flex;
  gap: 12px;
  min-width: 0;
}

.categories {
  display: grid;
  gap: 4px;
  width: 80px;
  align-content: start;
}

.atoms {
  flex: 1;
  overflow-y: auto;
  max-height: 340px;
  display: grid;
  gap: 4px;
  align-content: start;
}

.atoms.wide {
  width: 100%;
}

.atom {
  display: grid;
  grid-template-columns: 16px 76px 1fr;
  gap: 6px;
  align-items: baseline;
  padding: 4px 6px;
  border-radius: 6px;
  font-size: 12px;
  cursor: pointer;
}

.atom.result {
  grid-template-columns: 16px 100px 1fr 40px;
}

.atom.selected {
  background: #eef3ea;
}

.def {
  color: var(--muted);
  font-size: 11px;
}

.score {
  text-align: right;
  color: var(--muted);
  font-size: 11px;
}

.error {
  color: #a36a00;
  font-size: 12px;
  margin: 0;
}

.muted {
  color: var(--muted);
  font-size: 12px;
}
</style>
