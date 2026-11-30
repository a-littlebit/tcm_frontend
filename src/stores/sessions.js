import { defineStore } from 'pinia'
import {
  createSession,
  getSnapshot,
  listSessions,
  selectFormula
} from '@/api/sessions'

export const useSessionsStore = defineStore('sessions', {
  state: () => ({
    items: [],
    total: 0,
    currentId: '',
    snapshot: null,
    loading: false
  }),
  getters: {
    current: (state) => state.snapshot,
    busy: (state) => Boolean(state.snapshot && state.snapshot.busy)
  },
  actions: {
    async refreshList() {
      const data = await listSessions()
      this.items = data.sessions
      this.total = data.total
    },
    async open(sessionId) {
      this.loading = true
      try {
        this.currentId = sessionId
        this.snapshot = await getSnapshot(sessionId)
        return this.snapshot
      } finally {
        this.loading = false
      }
    },
    async reloadSnapshot() {
      if (!this.currentId) return null
      this.snapshot = await getSnapshot(this.currentId)
      return this.snapshot
    },
    async selectFormula(name) {
      this.snapshot = await selectFormula(this.currentId, name)
      return this.snapshot
    },
    async create(payload) {
      const { session_id: sessionId } = await createSession(payload)
      await this.refreshList()
      await this.open(sessionId)
      return sessionId
    }
  }
})
