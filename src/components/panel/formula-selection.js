export const NO_SELECTION_LABEL = '生成病历前请先选一首方'

const nameOf = (item) => (typeof item === 'string' ? item : item && item.name)

// 后端快照用 ancient 暴露已采纳典籍方；兼容 ancient_selected 字段（若后续透出）。
const ancientCandidates = (snapshot) =>
  snapshot.ancient_selected || snapshot.ancient || []

/**
 * 医生可选方列表：指南首选 / 备选 + 已采纳典籍方，不含 blocked。
 * 同名只保留首次出现项（指南方在典籍方之前，故指南优先）。
 * 病历已生成（emr 非空）时返回空列表，表示选方已锁定。
 */
export function candidateList(snapshot) {
  if (!snapshot || snapshot.emr) return []

  const formulas = snapshot.formulas || {}
  const blocked = new Set(
    (formulas.blocked || []).map(nameOf).filter(Boolean)
  )
  const seen = new Set()
  const list = []

  const add = (item, source, origin) => {
    const name = nameOf(item)
    if (!name || blocked.has(name) || seen.has(name)) return
    seen.add(name)
    list.push({ name, source, origin, label: `${name}（${source}/${origin}）` })
  }

  add(formulas.primary, 'guideline', 'primary')
  for (const item of formulas.backup || []) add(item, 'guideline', 'backup')
  for (const item of ancientCandidates(snapshot)) add(item, 'ancient', 'ancient')

  return list
}

/** 顶部「已选方」摘要；无选中时给出选方提示。 */
export function selectionLabel(selected) {
  if (!selected || !selected.name) return NO_SELECTION_LABEL
  return `已选方：${selected.name}（${selected.source}/${selected.origin}）`
}
