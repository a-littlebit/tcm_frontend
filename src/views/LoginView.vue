<template>
  <div class="login-page">
    <form class="login-card" @submit.prevent="submit">
      <h1>智脉脾胃 · 医生端</h1>
      <p class="hint">
        {{ mode === 'register'
          ? '演示环境可自行注册；正式环境请用机构分配的账号'
          : '用机构分配的账号登录' }}
      </p>
      <input
        v-if="mode === 'register'"
        v-model="displayName"
        placeholder="姓名（选填）"
      />
      <input v-model="username" placeholder="用户名" autocomplete="username" />
      <input
        v-model="password"
        type="password"
        placeholder="密码"
        autocomplete="current-password"
      />
      <button type="submit" :disabled="loading || !username || !password">
        {{ loading ? (mode === 'register' ? '注册中…' : '登录中…')
                   : (mode === 'register' ? '注册并进入' : '登录') }}
      </button>
      <button type="button" class="switch" @click="toggleMode">
        {{ mode === 'register' ? '已有账号？去登录' : '演示环境？注册新账号' }}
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

const mode = ref('login')
const username = ref('')
const password = ref('')
const displayName = ref('')
const loading = ref(false)
const error = ref('')

function toggleMode() {
  mode.value = mode.value === 'login' ? 'register' : 'login'
  error.value = ''
}

async function submit() {
  loading.value = true
  error.value = ''
  try {
    if (mode.value === 'register') {
      await auth.register(username.value.trim(), password.value, displayName.value.trim())
    } else {
      await auth.login(username.value.trim(), password.value)
    }
    const target =
      typeof route.query.redirect === 'string' ? route.query.redirect : '/sessions'
    router.replace(target)
  } catch (err) {
    error.value = ({
      invalid_credentials: '用户名或密码不正确',
      username_taken: '用户名已被占用，请换一个',
      invalid_username: '用户名只能由字母、数字、下划线组成，3–32 位'
    })[err.code] || err.message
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

button.switch {
  background: transparent;
  color: var(--brand);
  font-size: 12px;
  padding: 0;
}

.error {
  color: var(--warn);
  font-size: 12px;
  margin: 0;
}
</style>
