/** 左侧导航高亮判定。就诊工作区无论走新路由 /sessions 还是旧路由
 *  /patients/:id/visit/:sid，都属于「会话」，不属于「患者」。 */

const VISIT_ROUTE = /^\/patients\/[^/]+\/visit\/[^/]+/

export function navActive(to, path) {
  if (to === '/sessions') {
    return path.startsWith('/sessions') || VISIT_ROUTE.test(path)
  }
  if (to === '/patients') {
    return path === '/patients' || /^\/patients\/[^/]+$/.test(path)
  }
  return path.startsWith(to)
}
