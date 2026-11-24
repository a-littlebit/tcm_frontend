import http from './http'

export const listPatients = (query = '', limit = 20) =>
  http.get('/patients', { params: { query, limit } })

export const createPatient = (payload) => http.post('/patients', payload)

export const patchPatient = (id, payload) => http.patch(`/patients/${id}`, payload)
