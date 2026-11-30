import http from './http'

export const listSessions = (limit = 20) =>
  http.get('/sessions', { params: { limit } })

export const createSession = (payload) => http.post('/sessions', payload)

export const getSnapshot = (sessionId) => http.get(`/sessions/${sessionId}`)

export const patchEvidence = (sessionId, payload) =>
  http.patch(`/sessions/${sessionId}/evidence`, payload)

export const selectFormula = (sessionId, name) =>
  http.patch(`/sessions/${sessionId}/formula-selection`, { name })

export const postModality = (sessionId, payload) =>
  http.post(`/sessions/${sessionId}/modality`, payload)

export const patchEmr = (sessionId, payload) =>
  http.patch(`/sessions/${sessionId}/emr`, payload)
