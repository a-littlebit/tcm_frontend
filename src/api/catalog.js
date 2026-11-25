import http from './http'

let cache = null

export async function loadAtoms() {
  if (cache) return cache
  cache = (await http.get('/catalog/atoms')).axes
  return cache
}

export function atomsOfAxis(axes, axis) {
  const target = axes.find((item) => item.axis === axis)
  return target ? target.categories.flatMap((item) => item.atoms) : []
}

export function clearCatalogCache() {
  cache = null
}

// signal 来自 AbortController：输入防抖时取消在途请求
export const searchAtoms = (q, top_k = 20, signal) =>
  http.get('/catalog/atoms/search', { params: { q, top_k }, signal })
