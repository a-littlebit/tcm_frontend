/** 回溯页的原子 id → 名称；目录里没有就原样显示，避免出现 undefined。 */
export function atomLabel(byId, atomId) {
  return byId?.[atomId]?.name || atomId
}


export function atomLabels(byId, ids = []) {
  return (ids || []).map((id) => atomLabel(byId, id))
}
