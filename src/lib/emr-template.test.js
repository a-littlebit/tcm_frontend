// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'
import { buildBindObject, escapeHtml, renderBindHtml } from './emr-template'

const EMR = {
  chief_complaint: '胃脘隐痛 3 天',
  present_illness: '问诊：胃脘隐痛；舌象：舌淡。',
  diagnosis: '寒热错杂证；治法：寒热平调',
  treatment_principle: '寒热平调，消痞散结',
  prescription: '半夏泻心汤；组成：半夏、干姜；用法：每日1剂',
  advice: '忌生冷；症状加重及时复诊。',
  generated_at: '2026-11-24T21:10:00+00:00'
}

const PATIENT = {
  name: '张三',
  gender: '男',
  age: 42,
  phone: '139',
  past_history: '高血压',
  allergy: '青霉素',
  visit_count: 2
}

describe('buildBindObject', () => {
  it('maps emr body and patient header', () => {
    const bind = buildBindObject(EMR, PATIENT, { display_name: '李医生' })
    expect(bind.pat_name).toBe('张三')
    expect(bind.pat_age).toBe('42')
    expect(bind.pat_appeal).toBe('胃脘隐痛 3 天')
    expect(bind.diagnosis).toContain('寒热错杂')
    expect(bind.principle).toBe('寒热平调，消痞散结')
    expect(bind.doctor_name).toBe('李医生')
  })

  it('marks revisit when visit_count > 1', () => {
    expect(buildBindObject(EMR, PATIENT, null).firstcall).toBe('2')
    expect(buildBindObject(EMR, { ...PATIENT, visit_count: 1 }, null).firstcall).toBe('1')
  })

  it('leaves missing patient fields empty', () => {
    const bind = buildBindObject(EMR, null, null)
    expect(bind.pat_name).toBe('')
    expect(bind.doctor_name).toBe('')
  })
})

describe('escapeHtml', () => {
  it('escapes angle brackets and quotes', () => {
    expect(escapeHtml('<b>"x"</b>')).toBe('&lt;b&gt;&quot;x&quot;&lt;/b&gt;')
  })
})

describe('renderBindHtml', () => {
  it('writes value into field by id', () => {
    const html = renderBindHtml(
      '<field id="pat_name">旧值</field><field id="presc"></field>',
      { pat_name: '张三', presc: '半夏泻心汤' }
    )
    expect(html).toContain('张三')
    expect(html).toContain('半夏泻心汤')
    expect(html).not.toContain('旧值')
  })
})
