import { describe, it, expect } from 'vitest'
import { atomLabel } from './atom-label'

describe('atomLabel', () => {
  it('已知原子显示名称', () => {
    expect(atomLabel({ 'L1-T001': { name: '舌淡' } }, 'L1-T001')).toBe('舌淡')
  })
  it('未知原子保留原值，不显示 undefined', () => {
    expect(atomLabel({}, 'L1-X999')).toBe('L1-X999')
  })
})

import { atomLabels } from './atom-label'

describe('atomLabels', () => {
  it('一组 id 全部转成名称，未知 id 原样保留', () => {
    expect(atomLabels({ 'L1-T001': { name: '舌淡' } }, ['L1-T001', 'L1-X9']))
      .toEqual(['舌淡', 'L1-X9'])
  })
})
