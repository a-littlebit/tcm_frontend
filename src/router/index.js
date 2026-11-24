import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const routes = [
  {
    path: '/login',
    name: 'login',
    component: () => import('@/views/LoginView.vue')
  },
  {
    path: '/',
    component: () => import('@/layouts/AppShell.vue'),
    children: [
      {
        path: '',
        name: 'workspace',
        component: () => import('@/views/WorkspaceView.vue')
      },
      {
        path: 'graph',
        name: 'graph',
        component: () => import('@/views/GraphPage.vue')
      },
      {
        path: 'health',
        name: 'health',
        component: () => import('@/views/HealthPage.vue')
      },
      {
        path: 'review',
        name: 'review',
        component: () => import('@/views/ReviewPage.vue')
      }
    ]
  }
]

const router = createRouter({ history: createWebHistory(), routes })

router.beforeEach((to) => {
  const auth = useAuthStore()
  if (to.name !== 'login' && !auth.signedIn) {
    return { name: 'login', query: { redirect: to.fullPath } }
  }
  if (to.name === 'login' && auth.signedIn) return { path: '/' }
  return true
})

router.afterEach((to) => {
  const titles = {
    workspace: '会话',
    graph: '知识图谱',
    health: '健康管理',
    review: '疗效回溯',
    login: '登录'
  }
  document.title = `${titles[to.name] || '智脉脾胃'} · 医生端`
})

export default router
