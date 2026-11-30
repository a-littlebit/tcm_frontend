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
    redirect: '/sessions'
  },
  {
    path: '/',
    component: () => import('@/layouts/AppShell.vue'),
    children: [
      {
        path: 'sessions',
        name: 'sessions',
        component: () => import('@/views/WorkspaceView.vue'),
        meta: { requiresAuth: true }
      },
      {
        path: 'patients',
        name: 'patients',
        component: () => import('@/views/PatientListPage.vue')
      },
      {
        path: 'patients/:id',
        name: 'patient-detail',
        component: () => import('@/views/PatientDetailPage.vue'),
        props: true
      },
      {
        path: 'patients/:id/visit/:sid',
        name: 'visit',
        component: () => import('@/views/WorkspaceView.vue'),
        props: true
      },
      {
        path: 'graph',
        name: 'graph',
        component: () => import('@/views/GraphPage.vue')
      },
      {
        path: 'review',
        name: 'review',
        component: () => import('@/views/ReviewEntry.vue')
      },
      {
        path: 'review/:id',
        name: 'review-dashboard',
        component: () => import('@/views/ReviewDashboard.vue'),
        props: true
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
  if (to.name === 'login' && auth.signedIn) return { name: 'sessions' }
  return true
})

router.afterEach((to) => {
  const titles = {
    sessions: '会话',
    patients: '患者',
    'patient-detail': '患者详情',
    visit: '本次就诊',
    graph: '知识图谱',
    review: '疗效回溯',
    'review-dashboard': '疗效回溯',
    login: '登录'
  }
  document.title = `${titles[to.name] || '智脉脾胃'} · 医生端`
})

export default router
