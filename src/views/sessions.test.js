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

import { navActive } from '@/components/shell/nav-active'

describe('nav highlight', () => {
  it('旧就诊路由高亮会话，不高亮患者', () => {
    const path = '/patients/P1/visit/S2'
    expect(navActive('/sessions', path)).toBe(true)
    expect(navActive('/patients', path)).toBe(false)
  })
  it('患者列表与详情仍高亮患者', () => {
    expect(navActive('/patients', '/patients')).toBe(true)
    expect(navActive('/patients', '/patients/P1')).toBe(true)
    expect(navActive('/sessions', '/patients/P1')).toBe(false)
  })
  it('会话页高亮会话', () => {
    expect(navActive('/sessions', '/sessions')).toBe(true)
    expect(navActive('/sessions', '/sessions?sid=S1'.split('?')[0])).toBe(true)
  })
})
