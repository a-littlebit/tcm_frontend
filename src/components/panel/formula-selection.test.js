import { describe, expect, it } from 'vitest'
import {
  candidateList,
  selectionLabel,
  NO_SELECTION_LABEL
} from './formula-selection'

const baseSnapshot = {
  formulas: {
    primary: '化肝煎',
    backup: ['龙胆泻肝汤', '丹栀逍遥散'],
    blocked: [{ name: '小柴胡汤', reasons: ['孕妇禁忌'] }],
    warnings: []
  },
  ancient_selected: [
    { name: '丹栀逍遥散', source: '《内科摘要》' },
    { name: '半夏泻心汤', source: '《伤寒论》' },
    { name: '小柴胡汤', source: '《伤寒论》' }
  ],
  ancient: [],
  emr: null,
  selected_formula: null
}

describe('candidateList', () => {
  it('包含 primary / backup / 已采纳典籍方，并给出来源与标签', () => {
    const list = candidateList(baseSnapshot)

    expect(list.map((item) => item.name)).toEqual([
      '化肝煎',
      '龙胆泻肝汤',
      '丹栀逍遥散',
      '半夏泻心汤'
    ])
    expect(list[0]).toEqual({
      name: '化肝煎',
      source: 'guideline',
      origin: 'primary',
      label: '化肝煎（guideline/primary）'
    })
    expect(list[1]).toMatchObject({ source: 'guideline', origin: 'backup' })
    expect(list[3]).toMatchObject({
      name: '半夏泻心汤',
      source: 'ancient',
      origin: 'ancient'
    })
  })

  it('同名去重，指南方优先于典籍方', () => {
    const list = candidateList(baseSnapshot)
    const duplications = list.filter((item) => item.name === '丹栀逍遥散')

    expect(duplications).toHaveLength(1)
    expect(duplications[0]).toMatchObject({ source: 'guideline', origin: 'backup' })
  })

  it('被安全规则拦下的方永远不进入候选', () => {
    const list = candidateList(baseSnapshot)

    expect(list.some((item) => item.name === '小柴胡汤')).toBe(false)
  })

  it('生成病历后候选为空（锁定）', () => {
    expect(candidateList({ ...baseSnapshot, emr: { prescription: '旧病历' } })).toEqual([])
  })

  it('无方剂结论或无快照时返回空', () => {
    expect(candidateList({})).toEqual([])
    expect(candidateList(null)).toEqual([])
  })

  it('快照只暴露 ancient 时也能识别已采纳典籍方', () => {
    const snapshot = {
      ...baseSnapshot,
      ancient_selected: undefined,
      ancient: [{ name: '半夏泻心汤', source: '《伤寒论》' }]
    }

    expect(candidateList(snapshot).map((item) => item.name)).toEqual([
      '化肝煎',
      '龙胆泻肝汤',
      '丹栀逍遥散',
      '半夏泻心汤'
    ])
  })
})

describe('selectionLabel', () => {
  it('已选方展示来源与出处', () => {
    expect(
      selectionLabel({ name: '化肝煎', source: 'guideline', origin: 'primary' })
    ).toBe('已选方：化肝煎（guideline/primary）')
    expect(
      selectionLabel({ name: '丹栀逍遥散', source: 'ancient', origin: 'ancient' })
    ).toBe('已选方：丹栀逍遥散（ancient/ancient）')
  })

  it('无选中时提示先选方', () => {
    expect(selectionLabel(null)).toBe(NO_SELECTION_LABEL)
    expect(selectionLabel(undefined)).toBe(NO_SELECTION_LABEL)
    expect(selectionLabel({})).toBe(NO_SELECTION_LABEL)
  })
})
