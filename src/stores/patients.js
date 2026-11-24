import { defineStore } from 'pinia'
import { listPatients, createPatient, patchPatient } from '@/api/patients'

export const usePatientsStore = defineStore('patients', {
  state: () => ({
    items: [],
    total: 0,
    currentId: '',
    current: null,
    loading: false
  }),
  actions: {
    async refreshList(query = '', limit = 20) {
      const data = await listPatients(query, limit)
      this.items = data.patients
      this.total = data.total
    },
    async open(patientId) {
      this.loading = true
      try {
        this.currentId = patientId
        this.current = this.items.find((p) => p.id === patientId) || null
        return this.current
      } finally {
        this.loading = false
      }
    },
    async create(payload) {
      const { patient } = await createPatient(payload)
      await this.refreshList()
      return patient.id
    },
    async patch(id, payload) {
      const { patient } = await patchPatient(id, payload)
      const index = this.items.findIndex((p) => p.id === id)
      if (index >= 0) this.items[index] = patient
      if (this.currentId === id) this.current = patient
      return patient
    }
  }
})
