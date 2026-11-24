import { defineStore } from 'pinia'
import { openStream, readEventStream } from '@/lib/sse'
import { applyEvent, emptyRun } from '@/lib/run-events'

export const useRunStore = defineStore('run', {
  state: () => ({ run: emptyRun() }),
  actions: {
    reset() {
      this.run = emptyRun()
    },

    async send(sessionId, text, hooks = {}) {
      this.run = { ...emptyRun(), status: 'streaming' }
      try {
        const response = await openStream(
          `/api/v1/sessions/${sessionId}/messages`,
          { method: 'POST', body: { text } }
        )
        await this._consume(response, hooks)
      } catch (error) {
        this.run = { ...this.run, status: 'done', error: error.message }
        if (hooks.onError) hooks.onError(error)
      }
    },

    async attach(sessionId, hooks = {}) {
      this.run = { ...emptyRun(), status: 'streaming' }
      try {
        const response = await openStream(
          `/api/v1/sessions/${sessionId}/stream?from=begin`
        )
        await this._consume(response, hooks)
      } catch (error) {
        this.run = { ...this.run, status: 'done', error: error.message }
      }
    },

    async _consume(response, hooks) {
      await readEventStream(response, (event) => {
        this.run = applyEvent(this.run, event)
        if (event.type === 'state_changed' && hooks.onStateChanged) {
          hooks.onStateChanged()
        }
        if (event.type === 'done' && hooks.onDone) hooks.onDone()
      })
      if (this.run.status !== 'done') {
        this.run = { ...this.run, status: 'done' }
      }
    }
  }
})
