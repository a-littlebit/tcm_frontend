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
    return {
      kind: item.kind,
      satisfied,
      mark: satisfied ? '✓' : '✗',
      kindText: KIND_TEXT[item.kind] || item.kind,
      text: item.text,
      detail: satisfied
        ? `命中：${names(item.hit_names)}`
        : `缺：${names(item.missing)}`
    }
  })
}
