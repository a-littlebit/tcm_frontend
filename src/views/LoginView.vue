<template>
  <div class="login-page">
    <form class="login-card" @submit.prevent="submit">
      <h1>智脉脾胃 · 医生端</h1>
      <p class="hint">用机构分配的账号登录</p>
      <input v-model="username" placeholder="用户名" autocomplete="username" />
      <input
        v-model="password"
        type="password"
        placeholder="密码"
        autocomplete="current-password"
      />
      <button type="submit" :disabled="loading">
        {{ loading ? '登录中…' : '登录' }}
      </button>
      <p v-if="error" class="error">{{ error }}</p>
    </form>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const router = useRouter()
const route = useRoute()

const username = ref('')
const password = ref('')
const loading = ref(false)
const error = ref('')

async function submit() {
  if (!username.value || !password.value) return
  loading.value = true
  error.value = ''
  try {
    await auth.login(username.value.trim(), password.value)
    const target =
      typeof route.query.redirect === 'string' ? route.query.redirect : '/sessions'
    router.replace(target)
  } catch (err) {
    error.value =
      err.code === 'invalid_credentials' ? '用户名或密码不正确' : err.message
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-page {
  display: grid;
  place-items: center;
  height: 100vh;
  background: var(--bg);
}

.login-card {
  display: grid;
  gap: 12px;
  width: 320px;
  padding: 32px;
  background: var(--panel);
  border: 1px solid var(--line);
  border-radius: 12px;
}

h1 {
  font-size: 18px;
  margin: 0;
}

.hint {
  font-size: 12px;
  color: var(--muted);
  margin: 0 0 8px;
}

input {
  padding: 10px 12px;
  border: 1px solid var(--line);
  border-radius: 8px;
  font-size: 14px;
  font-family: inherit;
}

button {
  padding: 10px;
  border: none;
  border-radius: 8px;
  background: var(--brand);
  color: #fff;
  font-size: 14px;
  cursor: pointer;
}

button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.error {
  color: var(--warn);
  font-size: 12px;
  margin: 0;
}
</style>
