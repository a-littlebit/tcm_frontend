import { describe, expect, it } from 'vitest'
import { ADVICE, adviceFor } from './advice'

describe('adviceFor', () => {
  it('maps every backend advice_key', () => {
    for (const key of [
      'normal', 'mild', 'moderate_spleen_cold', 'moderate_damp_heat',
      'moderate_food_stagnation', 'moderate_general', 'severe', 'medical_referral'
    ]) {
      expect(adviceFor(key).title).toBeTruthy()
    }
  })
  it('falls back to mild for unknown key', () => {
    expect(adviceFor('nope')).toBe(ADVICE.mild)
  })
  it('marks unreachable branches', () => {
    // 文案保留，不做"删死代码"式清理
    expect(ADVICE.severe.title).toBeTruthy()
  })
})
