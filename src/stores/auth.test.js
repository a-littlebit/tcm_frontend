import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'

vi.mock('@/api/http', () => ({
  default: { post: vi.fn() },
  TOKEN_KEY: 'tcm_token'
}))

import http from '@/api/http'
import { useAuthStore } from './auth'

describe('auth.register', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
    const store = {}
    vi.stubGlobal('localStorage', {
      getItem: (key) => store[key] ?? null,
      setItem: (key, value) => { store[key] = value },
      removeItem: (key) => { delete store[key] }
    })
  })

  it('注册后自动登录，拿到 token 并落到 store', async () => {
    http.post
      .mockResolvedValueOnce({ user: { id: 1, username: 'demo' } })
      .mockResolvedValueOnce({ access_token: 'tok', user: { id: 1, username: 'demo' } })

    const auth = useAuthStore()
    await auth.register('demo', 'secret123', '演示医生')

    expect(http.post).toHaveBeenNthCalledWith(1, '/auth/register', {
      username: 'demo', password: 'secret123', display_name: '演示医生'
    })
    expect(http.post).toHaveBeenNthCalledWith(2, '/auth/login', {
      username: 'demo', password: 'secret123'
    })
    expect(auth.token).toBe('tok')
    expect(auth.user.username).toBe('demo')
  })
})
