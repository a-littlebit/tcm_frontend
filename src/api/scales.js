import http from './http'

export const getEffectivenessDefinition = () => http.get('/scales/effectiveness')

export const getScale = (sessionId) => http.get(`/sessions/${sessionId}/scale`)

export const submitScale = (sessionId, answers) =>
  http.post(`/sessions/${sessionId}/scale`, { answers })
