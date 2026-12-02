import { describe, expect, it } from 'vitest'
import { evidenceRows } from './diagnosis-evidence'

const evidence = [
  {
    kind: 'primary',
    text: '胃脘隐痛',
    satisfied: true,
    hit_names: ['胃脘隐痛', '喜温喜按'],
    missing: []
  },
  {
    kind: 'primary',
    text: '胃脘灼痛',
    satisfied: false,
    hit_names: [],
    missing: ['胸胁胀满', '口苦']
  },
  {
    kind: 'secondary',
    text: '口干',
    satisfied: true,
    hit_names: [],
    missing: []
  },
  {
    kind: 'secondary',
    text: '嘈杂吞酸',
    satisfied: false,
    hit_names: ['嘈杂'],
    missing: []
  }
]

describe('evidenceRows', () => {
  it('按原顺序输出 mark / kindText / text / detail', () => {
    expect(evidenceRows(evidence)).toEqual([
      {
        kind: 'primary',
        satisfied: true,
        blocked: false,
        mark: '✓',
        kindText: '主症',
        text: '胃脘隐痛',
        detail: '命中：胃脘隐痛、喜温喜按'
      },
      {
        kind: 'primary',
        satisfied: false,
        blocked: false,
        mark: '✗',
        kindText: '主症',
        text: '胃脘灼痛',
        detail: '缺：胸胁胀满、口苦'
      },
      {
        kind: 'secondary',
        satisfied: true,
        blocked: false,
        mark: '✓',
        kindText: '次症',
        text: '口干',
        detail: '命中：无'
      },
      {
        kind: 'secondary',
        satisfied: false,
        blocked: false,
        mark: '✗',
        kindText: '次症',
        text: '嘈杂吞酸',
        detail: '缺：无'
      }
    ])
  })

  it('命中时用「命中：」并列出全部命中名称，空列表写「无」', () => {
    const rows = evidenceRows([evidence[0], evidence[2]])

    expect(rows[0].detail).toBe('命中：胃脘隐痛、喜温喜按')
    expect(rows[1].detail).toBe('命中：无')
  })

  it('未命中时用「缺：」并列出全部缺失名称，空列表写「无」', () => {
    const rows = evidenceRows([evidence[1], evidence[3]])

    expect(rows[0].detail).toBe('缺：胸胁胀满、口苦')
    expect(rows[1].detail).toBe('缺：无')
  })

  it('不暴露 atom_id：输出行无 id 字段，detail 中不含原子 id', () => {
    const withIds = [
      {
        kind: 'primary',
        text: '胃脘隐痛',
        satisfied: true,
        hit_names: ['胃脘隐痛'],
        missing: [],
        atom_id: 'L1-S004',
        matched_atoms: ['L1-S004', 'L1-S005']
      }
    ]

    const [row] = evidenceRows(withIds)

    expect(row).not.toHaveProperty('atom_id')
    expect(row).not.toHaveProperty('matched_atoms')
    expect(JSON.stringify(row)).not.toContain('L1-S004')
  })

  it('空数组、null、undefined、非数组时返回 []', () => {
    expect(evidenceRows([])).toEqual([])
    expect(evidenceRows(null)).toEqual([])
    expect(evidenceRows(undefined)).toEqual([])
    expect(evidenceRows({})).toEqual([])
  })

  it('未知 kind 原样保留，不臆造主症/次症', () => {
    const [row] = evidenceRows([
      { kind: 'other', text: '某症', satisfied: true, hit_names: ['某症'], missing: [] }
    ])

    expect(row.kindText).toBe('other')
  })
})


describe('舌脉参考', () => {
  it('舌象/脉象用中文标签，不再显示英文 kind', () => {
    const rows = evidenceRows([
      { kind: 'tongue', text: '舌淡', satisfied: true, hit_names: ['舌淡'], missing: [] },
      { kind: 'pulse', text: '脉细', satisfied: false, hit_names: [], missing: ['脉细'] }
    ])

    expect(rows.map((row) => row.kindText)).toEqual(['舌象', '脉象'])
    expect(rows.map((row) => row.satisfied)).toEqual([true, false])
  })
})


describe('已被否认的判据', () => {
  it('用 ⊘ 标记并提示需医生改判，而不是显示「缺」', () => {
    const [row] = evidenceRows([
      {
        kind: 'primary', text: '脘腹痞满或疼痛', satisfied: false,
        blocked: true, hit_names: [], missing: []
      }
    ])

    expect(row.mark).toBe('⊘')
    expect(row.detail).toBe('已被患者否认，不参与辨证；需医生改判')
  })
})
