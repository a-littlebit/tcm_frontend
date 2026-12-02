import { describe, expect, it } from 'vitest'
import { compositeNames, needText } from './diagnosis-need'

describe('needText', () => {
  it('shows the gap for suspected candidates', () => {
    expect(needText(2)).toBe('缺 2 项')
  })

  it('says evidence is complete at zero', () => {
    expect(needText(0)).toBe('证据齐备')
  })

  it('explains unreachable criteria instead of a number', () => {
    expect(needText(null)).toBe('判据缺原子，无法补全')
    expect(needText(undefined)).toBe('判据缺原子，无法补全')
  })
})

describe('compositeNames', () => {
  it('joins all confirmed syndromes', () => {
    expect(compositeNames({ names: ['寒热错杂证', '脾胃湿热证'] })).toBe(
      '寒热错杂证、脾胃湿热证'
    )
  })

  it('falls back when the payload is empty or legacy', () => {
    expect(compositeNames(null)).toBe('多个证型')
    expect(compositeNames({ names: [] })).toBe('多个证型')
    expect(compositeNames({ primary_name: '旧字段' })).toBe('多个证型')
  })
})
