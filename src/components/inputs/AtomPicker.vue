<template>
  <el-dialog
    :model-value="modelValue"
    :title="title"
    width="620px"
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <div class="picker">
      <div class="axes">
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
        <div class="categories">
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

        <div class="atoms">
          <label
            v-for="atom in atoms"
            :key="atom.atom_id"
            class="atom"
            :class="{ selected: selected.includes(atom.atom_id) }"
          >
            <input v-model="selected" type="checkbox" :value="atom.atom_id" />
            <span class="name">{{ atom.name }}</span>
            <span class="def">{{ atom.definition }}</span>
          </label>
          <p v-if="!atoms.length" class="muted">该分类下暂无原子</p>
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

const props = defineProps({
  modelValue: Boolean,
  axis: { type: String, default: '' },
  title: { type: String, default: '选择原子' }
})
const emit = defineEmits(['update:modelValue', 'confirm'])

const catalog = useCatalogStore()
const currentAxis = ref(props.axis || '问诊')
const currentCategory = ref('')
const selected = ref([])

const visibleAxes = computed(() =>
  props.axis ? catalog.axes.filter((item) => item.axis === props.axis) : catalog.axes
)

const categories = computed(() => {
  const target = catalog.axes.find((item) => item.axis === currentAxis.value)
  return (target && target.categories) || []
})

const atoms = computed(() => {
  const target = categories.value.find((item) => item.category === currentCategory.value)
  return (target && target.atoms) || []
})

watch(
  () => props.modelValue,
  async (open) => {
    if (!open) return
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
  gap: 12px;
  min-height: 300px;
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

.atom.selected {
  background: #eef3ea;
}

.def {
  color: var(--muted);
  font-size: 11px;
}

.muted {
  color: var(--muted);
  font-size: 12px;
}
</style>
