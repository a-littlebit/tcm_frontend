import http from './http'

export const answerConstitution = (patientId, answers) =>
  http.post(`/patients/${patientId}/constitution/answer`, { answers })

export const listConstitutions = (patientId) =>
  http.get(`/patients/${patientId}/constitution`)
