import { defineStore } from 'pinia'
import { getTimeline } from '@/api/review'

export const useReviewStore = defineStore('review', {
  state: () => ({
    timeline: null,
    loading: false,
    error: ''
  }),
  actions: {
    async load(patientId, limit = 200) {
      this.loading = true
      this.error = ''
      try {
        this.timeline = await getTimeline(patientId, limit)
        return this.timeline
      } catch (error) {
        this.error = error.message || '回溯数据加载失败'
        this.timeline = null
        return null
      } finally {
        this.loading = false
      }
    },
    reset() {
      this.timeline = null
      this.error = ''
    }
  }
})
