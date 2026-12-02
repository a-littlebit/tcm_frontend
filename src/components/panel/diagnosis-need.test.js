import { describe, expect, it } from 'vitest'
import { candidateHitText, compositeNames, needText } from './diagnosis-need'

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

describe('candidateHitText', () => {
  it('显示主症/次症命中数，并列出已命中判据', () => {
    expect(candidateHitText({
      m: 1, s: 2, min_primary: 2, min_secondary: 2,
      hits: ['口干或口苦', '纳呆']
    })).toBe('主症 1/2 · 次症 2/2 · 命中：口干或口苦、纳呆')
  })

  it('命中判据过多时只列前 4 项', () => {
    const text = candidateHitText({
      m: 2, s: 3, min_primary: 2, min_secondary: 2,
      hits: ['a', 'b', 'c', 'd', 'e']
    })
    expect(text).toContain('a、b、c、d')
    expect(text).not.toContain('e')
  })

  it('无命中判据时只显示计数', () => {
    expect(candidateHitText({ m: 0, s: 0, hits: [] })).toBe('主症 0/2 · 次症 0/2')
  })
})
