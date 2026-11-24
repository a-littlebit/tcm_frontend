import { describe, expect, it } from 'vitest'
import { linePoints, pulseIndex } from './chart'

describe('linePoints', () => {
  it('handles empty and single value', () => {
    expect(linePoints([])).toBe('')
    expect(linePoints([5])).toContain(',')
  })
  it('handles equal values without dividing by zero', () => {
    const points = linePoints([3, 3, 3])
    expect(points.split(' ')).toHaveLength(3)
    expect(points).not.toContain('NaN')
  })
  it('maps ascending and descending to opposite ends', () => {
    const up = linePoints([0, 10], { width: 100, height: 20, padding: 0 })
    expect(up).toBe('0.0,20.0 100.0,0.0')
    const down = linePoints([10, 0], { width: 100, height: 20, padding: 0 })
    expect(down).toBe('0.0,0.0 100.0,20.0')
  })
})

describe('pulseIndex', () => {
  it('returns -1 for unknown labels', () => {
    expect(pulseIndex('结代')).toBe(-1)
    expect(pulseIndex('弦')).toBe(3)
  })
})
