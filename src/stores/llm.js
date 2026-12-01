import { defineStore } from 'pinia'
import { clearLlmConfig, getLlmConfig, saveLlmConfig } from '@/api/llm'

const BLANK = {
  configured: false,
  source: 'none',
  base_url: '',
  model: '',
  api_key_set: false,
  api_key_hint: '',
  updated_at: ''
}

export const useLlmStore = defineStore('llm', {
  state: () => ({
    status: { ...BLANK },
    loaded: false,
    loading: false,
    dialogOpen: false
  }),
  getters: {
    // 状态还没拉到时按「已配置」放行：真没配后端也会 503，不要一进页面就弹窗。
    configured: (state) => (state.loaded ? Boolean(state.status.configured) : true),
    source: (state) => state.status.source || 'none',
    isCustom: (state) => state.status.source === 'custom'
  },
  actions: {
    async load() {
      this.loading = true
      try {
        this.status = await getLlmConfig()
        this.loaded = true
      } finally {
        this.loading = false
      }
      return this.status
    },

    ensureLoaded() {
      if (this.loaded || this.loading) return Promise.resolve(this.status)
      // 未登录时 401 已由拦截器处理，这里静默即可，不阻塞页面
      return this.load().catch(() => this.status)
    },

    open() {
      this.dialogOpen = true
      this.ensureLoaded()
    },

    close() {
      this.dialogOpen = false
    },

    async save(payload) {
      this.status = await saveLlmConfig(payload)
      this.loaded = true
      return this.status
    },

    async clear() {
      this.status = await clearLlmConfig()
      this.loaded = true
      return this.status
    }
  }
})
