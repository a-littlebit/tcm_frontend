<template>
  <el-drawer
    :model-value="modelValue"
    title="新建会话"
    size="360px"
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <el-form label-position="top">
      <el-form-item label="患者">
        <el-select
          v-model="patientId"
          filterable
          allow-create
          clearable
          default-first-option
          placeholder="搜索已有患者，或直接输入新患者姓名"
          style="width: 100%"
        >
          <el-option v-for="p in patients" :key="p.id" :label="p.name" :value="p.id" />
        </el-select>
        <p class="hint">留空表示本次不挂患者（病历表头将缺少姓名）</p>
      </el-form-item>

      <el-form-item v-if="needCreate" label="新患者信息">
        <el-input v-model="form.name" placeholder="姓名" />
        <el-radio-group v-model="form.gender" class="row">
          <el-radio value="男">男</el-radio>
          <el-radio value="女">女</el-radio>
        </el-radio-group>
        <el-input-number v-model="form.age" :min="0" :max="150" placeholder="年龄" />
      </el-form-item>

      <el-form-item label="标题（可选）">
        <el-input v-model="title" placeholder="如：2026-11-24 上午门诊" />
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button @click="$emit('update:modelValue', false)">取消</el-button>
      <el-button type="primary" :loading="saving" @click="submit">
        创建并进入
      </el-button>
    </template>
  </el-drawer>
</template>

<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { createPatient, listPatients } from '@/api/patients'
import { useSessionsStore } from '@/stores/sessions'

const props = defineProps({ modelValue: Boolean })
const emit = defineEmits(['update:modelValue', 'created'])

const sessions = useSessionsStore()
const patients = ref([])
const patientId = ref('')
const title = ref('')
const saving = ref(false)
const form = reactive({ name: '', gender: '男', age: null })

const needCreate = computed(
  () =>
    Boolean(patientId.value) &&
    !patients.value.some((item) => item.id === patientId.value)
)

watch(
  () => props.modelValue,
  async (open) => {
    if (!open) return
    patientId.value = ''
    title.value = ''
    Object.assign(form, { name: '', gender: '男', age: null })
    try {
      patients.value = (await listPatients()).patients
    } catch (error) {
      ElMessage.error(error.message)
    }
  }
)

async function submit() {
  saving.value = true
  try {
    let targetPatient = patientId.value || null
    if (needCreate.value) {
      const name = form.name.trim() || patientId.value
      const created = await createPatient({
        name,
        gender: form.gender,
        age: form.age
      })
      targetPatient = created.patient.id
      patients.value.unshift(created.patient)
    }
    const sessionId = await sessions.create({
      title: title.value.trim(),
      patient_id: targetPatient
    })
    emit('created', sessionId)
    emit('update:modelValue', false)
  } catch (error) {
    ElMessage.error(error.message)
  } finally {
    saving.value = false
  }
}
</script>

<style scoped>
.hint {
  font-size: 11px;
  color: var(--muted);
  margin: 4px 0 0;
}
.row {
  display: flex;
  gap: 12px;
  margin: 8px 0;
}
</style>
