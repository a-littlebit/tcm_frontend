import { defineStore } from 'pinia'
import { getCapabilities } from '@/api/tongue'

export const useCapabilitiesStore = defineStore('capabilities', {
  state: () => ({
    loaded: false,
    loading: false,
    backend: '',
    tongue: { available: false }
  }),
  getters: {
    tongueReady: (state) => Boolean(state.tongue && state.tongue.available)
  },
  actions: {
    async ensureLoaded() {
      if (this.loaded || this.loading) return
      this.loading = true
      try {
        const data = await getCapabilities()
        this.backend = data.backend || ''
        this.tongue = data.tongue || { available: false }
      } catch {
        // 探测失败按"不支持"处理：隐藏入口，不影响其他功能
        this.tongue = { available: false }
      } finally {
        this.loading = false
        this.loaded = true
      }
    }
  }
})
