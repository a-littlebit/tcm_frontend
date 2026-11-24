import { defineStore } from 'pinia'
import { loadAtoms } from '@/api/catalog'

export const useCatalogStore = defineStore('catalog', {
  state: () => ({ axes: [], loading: false }),
  getters: {
    allAtoms: (state) =>
      state.axes.flatMap((axis) =>
        axis.categories.flatMap((category) => category.atoms)
      ),
    byId() {
      return Object.fromEntries(this.allAtoms.map((atom) => [atom.atom_id, atom]))
    }
  },
  actions: {
    async ensureLoaded() {
      if (this.axes.length || this.loading) return
      this.loading = true
      try {
        this.axes = await loadAtoms()
      } finally {
        this.loading = false
      }
    }
  }
})
