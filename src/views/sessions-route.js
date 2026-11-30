export function sessionParams(route) {
  return {
    sid: route.params.sid || route.query.sid || '',
    patientId: route.params.id || ''
  }
}
