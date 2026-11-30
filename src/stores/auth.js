import { defineStore } from 'pinia'
import http, { TOKEN_KEY } from '@/api/http'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: localStorage.getItem(TOKEN_KEY) || '',
    user: null
  }),
  getters: {
    signedIn: (state) => Boolean(state.token)
  },
  actions: {
    async register(username, password, displayName = '') {
      // 注册接口只返回 user，不带 token；演示场景直接接着登录，省掉二次输入。
      await http.post('/auth/register', {
        username,
        password,
        display_name: displayName
      })
      return this.login(username, password)
    },

    async login(username, password) {
      const data = await http.post('/auth/login', { username, password })
      this.token = data.access_token
      this.user = data.user
      localStorage.setItem(TOKEN_KEY, data.access_token)
      return data
    },
    async loadMe() {
      if (!this.token) return null
      this.user = (await http.get('/auth/me')).user
      return this.user
    },
    logout() {
      this.token = ''
      this.user = null
      localStorage.removeItem(TOKEN_KEY)
    }
  }
})
