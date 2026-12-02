const KIND_TEXT = {
  primary: '主症',
  secondary: '次症',
  tongue: '舌象',
  pulse: '脉象'
}

const names = (list) => (Array.isArray(list) && list.length ? list.join('、') : '无')

/**
 * 首选证型的逐条判据命中行。
 * 输入 view.evidence；只展示名称，不透出 atom_id / matched_atoms。
 */
export function evidenceRows(evidence) {
  if (!Array.isArray(evidence)) return []

  return evidence.map((item) => {
    const satisfied = Boolean(item.satisfied)
    const blocked = Boolean(item.blocked)
    return {
      kind: item.kind,
      satisfied,
      blocked,
      mark: blocked ? '⊘' : satisfied ? '✓' : '✗',
      kindText: KIND_TEXT[item.kind] || item.kind,
      text: item.text,
      detail: blocked
        ? '已被患者否认，不参与辨证；需医生改判'
        : satisfied
          ? `命中：${names(item.hit_names)}`
          : `缺：${names(item.missing)}`
    }
  })
}
