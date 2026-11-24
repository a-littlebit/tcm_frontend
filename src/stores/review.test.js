import { describe, expect, it, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useReviewStore } from './review'
import { getTimeline } from '@/api/review'

vi.mock('@/api/review', () => ({ getTimeline: vi.fn() }))

describe('review store', () => {
  it('loads timeline', async () => {
    setActivePinia(createPinia())
    getTimeline.mockResolvedValue({ visits: [1, 2], trends: {} })
    const store = useReviewStore()
    const result = await store.load('p1')
    expect(result.visits).toHaveLength(2)
    expect(store.loading).toBe(false)
  })

  it('handles error branch', async () => {
    setActivePinia(createPinia())
    getTimeline.mockRejectedValue(new Error('网络错误'))
    const store = useReviewStore()
    const result = await store.load('p1')
    expect(result).toBeNull()
    expect(store.error).toBe('网络错误')
  })

  it('respects truncated flag', async () => {
    setActivePinia(createPinia())
    getTimeline.mockResolvedValue({ visits: [], truncated: true })
    const store = useReviewStore()
    await store.load('p1', 1)
    expect(store.timeline.truncated).toBe(true)
  })
})
