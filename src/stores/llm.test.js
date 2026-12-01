import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'

vi.mock('@/api/llm', () => ({
  getLlmConfig: vi.fn(),
  saveLlmConfig: vi.fn(),
  clearLlmConfig: vi.fn()
}))

import { clearLlmConfig, getLlmConfig, saveLlmConfig } from '@/api/llm'
import { useLlmStore } from './llm'

const UNCONFIGURED = {
  configured: false, source: 'none', base_url: '', model: '',
  api_key_set: false, api_key_hint: '', updated_at: ''
}
const CUSTOM = {
  configured: true, source: 'custom', base_url: 'https://a/v1', model: 'm',
  api_key_set: true, api_key_hint: 'sk-…cdef', updated_at: '2026-12-01T00:00:00Z'
}

describe('llm store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
  })

  it('未拉到状态时不拦截发送，避免进页面就弹窗', () => {
    const llm = useLlmStore()
    expect(llm.configured).toBe(true)
    expect(llm.loaded).toBe(false)
  })

  it('拉到未配置后开始拦截，并给出 none 来源', async () => {
    getLlmConfig.mockResolvedValue(UNCONFIGURED)
    const llm = useLlmStore()

    await llm.load()

    expect(llm.configured).toBe(false)
    expect(llm.source).toBe('none')
  })

  it('保存后立即反映自定义配置', async () => {
    saveLlmConfig.mockResolvedValue(CUSTOM)
    const llm = useLlmStore()

    await llm.save({ base_url: 'https://a/v1', model: 'm', api_key: 'sk-abcdefgh' })

    expect(saveLlmConfig).toHaveBeenCalledWith({
      base_url: 'https://a/v1', model: 'm', api_key: 'sk-abcdefgh'
    })
    expect(llm.configured).toBe(true)
    expect(llm.isCustom).toBe(true)
    expect(llm.status.api_key_hint).toBe('sk-…cdef')
  })

  it('恢复默认后回到 env 来源', async () => {
    clearLlmConfig.mockResolvedValue({ ...CUSTOM, source: 'env', api_key_hint: '' })
    const llm = useLlmStore()
    llm.status = { ...CUSTOM }
    llm.loaded = true

    await llm.clear()

    expect(llm.source).toBe('env')
    expect(llm.isCustom).toBe(false)
    expect(llm.configured).toBe(true)
  })

  it('open/close 控制弹窗', () => {
    const llm = useLlmStore()
    getLlmConfig.mockResolvedValue(UNCONFIGURED)

    llm.open()
    expect(llm.dialogOpen).toBe(true)
    llm.close()
    expect(llm.dialogOpen).toBe(false)
  })
})
