/** 折线坐标换算：纯函数，供 TrendChart 用。不引图表库——三条趋势都是「日期→单值」。 */
export function linePoints(values, { width = 240, height = 60, padding = 6 } = {}) {
  if (!values.length) return ''
  if (values.length === 1) {
    const y = height / 2
    return `${padding},${y} ${width - padding},${y}`
  }
  const min = Math.min(...values)
  const max = Math.max(...values)
  const span = max - min || 1            // 等值时除零：用 1，画中线
  const innerW = width - padding * 2
  const innerH = height - padding * 2
  return values.map((value, index) => {
    const x = padding + (innerW * index) / (values.length - 1)
    const y = padding + innerH * (1 - (value - min) / span)
    return `${x.toFixed(1)},${y.toFixed(1)}`
  }).join(' ')
}

export function pulseIndex(summary) {
  // 脉名 → 序号，只为了让趋势图有纵坐标；临床解读看文字不看这条线
  const order = ['平', '浮', '沉', '弦', '滑', '细', '数', '迟', '涩']
  const index = order.indexOf(String(summary || '').trim())
  return index < 0 ? -1 : index
}
