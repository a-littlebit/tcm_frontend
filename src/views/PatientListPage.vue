<template>
  <div class="page">
    <header class="head">
      <h1>患者</h1>
      <div class="actions">
        <el-input
          v-model="query"
          placeholder="搜索姓名"
          clearable
          size="small"
          style="width: 180px"
          @keyup.enter="refresh"
          @clear="refresh"
        />
        <el-button type="primary" size="small" @click="drawer = true">+ 新建患者</el-button>
      </div>
    </header>

    <div v-if="patients.loading" class="muted">加载中…</div>
    <template v-else>
      <PatientCard
        v-for="item in patients.items"
        :key="item.id"
        :patient="item"
        @select="open"
      />
      <el-empty v-if="!patients.items.length" description="还没有患者，点右上角新建" />
    </template>

    <el-drawer v-model="drawer" title="新建患者" size="420px">
      <el-form :model="form" label-width="80px">
        <el-form-item label="姓名"><el-input v-model="form.name" /></el-form-item>
        <el-form-item label="性别">
          <el-radio-group v-model="form.gender">
            <el-radio label="男">男</el-radio>
            <el-radio label="女">女</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="年龄">
          <el-input-number v-model="form.age" :min="0" :max="150" />
        </el-form-item>
        <el-form-item label="电话"><el-input v-model="form.phone" /></el-form-item>
        <el-form-item label="既往史"><el-input v-model="form.past_history" type="textarea" /></el-form-item>
        <el-form-item label="过敏史"><el-input v-model="form.allergy" type="textarea" /></el-form-item>
        <el-form-item>
          <el-button type="primary" @click="create">保存</el-button>
        </el-form-item>
      </el-form>
    </el-drawer>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import PatientCard from '@/components/patient/PatientCard.vue'
import { usePatientsStore } from '@/stores/patients'

const patients = usePatientsStore()
const router = useRouter()
const query = ref('')
const drawer = ref(false)
const form = reactive({
  name: '', gender: '', age: null, phone: '', past_history: '', allergy: ''
})

async function refresh() {
  try {
    await patients.refreshList(query.value.trim())
  } catch (error) {
    ElMessage.error(error.message)
  }
}

function open(id) {
  router.push({ name: 'patient-detail', params: { id } })
}

async function create() {
  if (!form.name.trim()) {
    ElMessage.warning('请填姓名')
    return
  }
  try {
    const id = await patients.create({ ...form })
    drawer.value = false
    Object.assign(form, {
      name: '', gender: '', age: null, phone: '', past_history: '', allergy: ''
    })
    await refresh()
    open(id)
  } catch (error) {
    ElMessage.error(error.message)
  }
}

onMounted(refresh)
</script>

<style scoped>
.page { flex: 1; padding: 20px 24px; overflow-y: auto; min-width: 0; }
.head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px; }
h1 { font-size: 18px; font-weight: 600; margin: 0; }
.actions { display: flex; gap: 8px; }
.muted { color: var(--muted); font-size: 13px; }
</style>
