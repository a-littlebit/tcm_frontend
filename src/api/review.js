import http from './http'

/** 回溯主接口：一次拿就诊节点 + 三段趋势 + 体质摘要。 */
export const getTimeline = (patientId, limit = 200) =>
  http.get(`/patients/${patientId}/timeline`, { params: { limit } })

export const listPulseRecords = (patientId, params = {}) =>
  http.get(`/patients/${patientId}/pulse-records`, { params })

export const getAdvice = (sessionId) => http.get(`/sessions/${sessionId}/advice`)
