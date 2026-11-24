import http from './http'

export const fetchSubgraph = (sessionId, { depth = 2, limit = 80 } = {}) =>
  http.get('/graph/subgraph', {
    params: { session_id: sessionId || undefined, depth, limit }
  })
