import { describe, expect, it } from 'vitest'
import { qualityLabel, shortSha, summarize } from './summary'

const payload = {
  atoms: [{ atom_id: 'L1-T001', name: '舌淡', confidence: 0.81 }],
  status: {
    'L1-T001': 'present',
    'L1-T002': 'absent',
    'L1-T004': 'not_assessed'
  }
}

const byId = { 'L1-T002': { name: '苔白' } }

describe('summarize', () => {
  it('splits three states and resolves names', () => {
    const result = summarize(payload, byId)
    expect(result.present).toEqual([
      { atom_id: 'L1-T001', name: '舌淡', confidence: 0.81 }
    ])
    expect(result.absent).toEqual(['苔白'])
    expect(result.notAssessed).toEqual(['L1-T004'])
    expect(result.counts).toEqual({ present: 1, absent: 1, notAssessed: 1 })
  })

  it('tolerates empty payload', () => {
    const result = summarize(null, {})
    expect(result.counts).toEqual({ present: 0, absent: 0, notAssessed: 0 })
  })

  it('falls back to atom id when catalog misses it', () => {
    expect(summarize(payload, {}).absent).toEqual(['L1-T002'])
  })
})

describe('labels', () => {
  it('maps quality levels', () => {
    expect(qualityLabel('ok')).toBe('质量合格')
    expect(qualityLabel('warn')).toBe('质量警告')
    expect(qualityLabel('reject')).toBe('质量不合格')
  })

  it('shortens sha256', () => {
    expect(shortSha('ab12cd34ef56')).toBe('ab12cd34')
    expect(shortSha('')).toBe('')
  })
})
