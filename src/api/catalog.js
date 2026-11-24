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
