// 辨证面板的文案口径：缺口数量与复合证型名称。
// 抽成纯函数，避免模板里堆三元表达式，也方便单测锁定口径。

export function needText(need) {
  if (need === null || need === undefined) return '判据缺原子，无法补全'
  return need === 0 ? '证据齐备' : `缺 ${need} 项`
}

export function compositeNames(composite) {
  const names = composite && composite.names
  return names && names.length ? names.join('、') : '多个证型'
}

// 候选行第二行：主/次症命中数与已命中判据，便于横向比较。
export function candidateHitText(candidate) {
  if (!candidate) return ''
  const primary = `${candidate.m ?? 0}/${candidate.min_primary ?? 2}`
  const secondary = `${candidate.s ?? 0}/${candidate.min_secondary ?? 2}`
  const hits = Array.isArray(candidate.hits) ? candidate.hits : []
  const misses = Array.isArray(candidate.misses) ? candidate.misses : []
  const blocked = Array.isArray(candidate.blocked) ? candidate.blocked : []

  const parts = [`主症 ${primary} · 次症 ${secondary}`]
  if (hits.length) parts.push(`命中：${hits.slice(0, 3).join('、')}`)
  if (misses.length) parts.push(`未中：${misses.slice(0, 3).join('、')}`)
  if (blocked.length) parts.push(`已否认：${blocked.slice(0, 2).join('、')}`)
  return parts.join(' · ')
}
