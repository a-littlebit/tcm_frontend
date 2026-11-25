import { describe, expect, it } from 'vitest'
import { formatScore, mergeCandidates } from './search'

const results = [
  { atom_id: 'L1-S001', name: '胃脘隐痛', score: 0.5714 },
  { atom_id: 'L1-S999', name: '未知原子', score: 0 }
]
const byId = {
  'L1-S001': { atom_id: 'L1-S001', name: '胃脘隐痛', definition: '胃部隐隐作痛' }
}

describe('mergeCandidates', () => {
  it('uses catalog definition and keeps score', () => {
    expect(mergeCandidates(results, byId)).toEqual([
      { atom_id: 'L1-S001', name: '胃脘隐痛', definition: '胃部隐隐作痛', score: 0.5714 },
      { atom_id: 'L1-S999', name: '未知原子', definition: '', score: 0 }
    ])
  })

  it('prefers catalog name when it exists', () => {
    const renamed = { 'L1-S001': { name: '胃痛', definition: '' } }
    expect(mergeCandidates(results, renamed)[0].name).toBe('胃痛')
  })

  it('tolerates empty inputs', () => {
    expect(mergeCandidates([], byId)).toEqual([])
    expect(mergeCandidates(undefined, {})).toEqual([])
  })
})

describe('formatScore', () => {
  it('rounds to percent', () => {
    expect(formatScore(0.5714)).toBe('57%')
    expect(formatScore(0)).toBe('0%')
  })

  it('uses dash for missing score', () => {
    expect(formatScore(null)).toBe('—')
    expect(formatScore(undefined)).toBe('—')
  })
})
