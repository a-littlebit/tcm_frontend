import { describe, it, expect } from 'vitest'
import { sessionParams } from './sessions-route'

describe('sessions route params', () => {
  it('/sessions?sid=S1 解析出 S1，无患者 id', () => {
    expect(sessionParams({ path: '/sessions', query: { sid: 'S1' }, params: {} }))
      .toEqual({ sid: 'S1', patientId: '' })
  })
  it('旧路由 params 优先', () => {
    expect(sessionParams({ path: '/patients/P1/visit/S2',
                           query: {}, params: { id: 'P1', sid: 'S2' } }))
      .toEqual({ sid: 'S2', patientId: 'P1' })
  })
})
