const STATES = ['present', 'absent', 'not_assessed']

const confidenceOf = (payload, atomId) => {
  const hit = (payload?.atoms || []).find((atom) => atom.atom_id === atomId)
  return hit ? hit.confidence : null
}

export function summarize(payload, byId = {}) {
  const status = payload?.status || {}
  const payloadName = (atomId) =>
    (payload?.atoms || []).find((atom) => atom.atom_id === atomId)?.name
  // 名称优先用目录（含未见/未评估的原子），退回识别结果自带的 name，最后才用 id
  const nameOf = (atomId) => byId[atomId]?.name || payloadName(atomId) || atomId
  const idsOf = (state) =>
    Object.keys(status).filter((atomId) => status[atomId] === state)

  const presentIds = idsOf(STATES[0])
  const absentIds = idsOf(STATES[1])
  const notAssessedIds = idsOf(STATES[2])

  return {
    present: presentIds.map((atomId) => ({
      atom_id: atomId,
      name: nameOf(atomId),
      confidence: confidenceOf(payload, atomId)
    })),
    absent: absentIds.map(nameOf),
    notAssessed: notAssessedIds.map(nameOf),
    counts: {
      present: presentIds.length,
      absent: absentIds.length,
      notAssessed: notAssessedIds.length
    }
  }
}

export function qualityLabel(level) {
  return { ok: '质量合格', warn: '质量警告', reject: '质量不合格' }[level] || level || ''
}

export function shortSha(sha) {
  return sha ? String(sha).slice(0, 8) : ''
}
