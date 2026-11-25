export function mergeCandidates(results = [], byId = {}) {
  return results.map((item) => {
    const meta = byId[item.atom_id] || {}
    return {
      atom_id: item.atom_id,
      name: meta.name || item.name,
      definition: meta.definition || '',
      score: item.score
    }
  })
}

export function formatScore(score) {
  return typeof score === 'number' && Number.isFinite(score)
    ? `${Math.round(score * 100)}%`
    : '—'
}
