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
