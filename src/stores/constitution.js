import { defineStore } from 'pinia'
import { answerConstitution, listConstitutions } from '@/api/constitution'

export const useConstitutionStore = defineStore('constitution', {
  state: () => ({
    answers: {},
    order: [],
    step: null,
    result: null,
    history: []
  }),
  actions: {
    async loadHistory(patientId) {
      const data = await listConstitutions(patientId)
      this.history = data.assessments
    },
    async advance(patientId, key, value) {
      if (key && value !== undefined) {
        this.answers = { ...this.answers, [key]: value }
        this.order.push(key)
      }
      const response = await answerConstitution(patientId, this.answers)
      if (response.done) {
        this.result = response.result
        this.step = null
        await this.loadHistory(patientId)
      } else {
        this.step = response
      }
      return response
    },
    back() {
      // 回退一题 = 从 answers 删掉最后一个键再提交，后端自然回到那一题
      const last = this.order.pop()
      if (!last) return false
      const next = { ...this.answers }
      delete next[last]
      this.answers = next
      this.result = null
      return true
    },
    reset() {
      this.answers = {}
      this.order = []
      this.step = null
      this.result = null
    }
  }
})
