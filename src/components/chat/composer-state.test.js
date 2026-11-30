import { describe, it, expect } from 'vitest'
import { composerDisabled, composerHint } from './composer-state'

describe('composer-state', () => {
  it('冻结时禁用输入，且提示新建会话', () => {
    const state = { frozen: true, busy: false, status: 'idle' }
    expect(composerDisabled(state)).toBe(true)
    expect(composerHint(state)).toBe('会话已中断，请新建会话')
  })
  it('生成中禁用但提示正在生成', () => {
    const state = { frozen: false, busy: false, status: 'streaming' }
    expect(composerDisabled(state)).toBe(true)
    expect(composerHint(state)).toBe('正在生成…')
  })
  it('正常状态可输入', () => {
    const state = { frozen: false, busy: false, status: 'idle' }
    expect(composerDisabled(state)).toBe(false)
    expect(composerHint(state)).toBe('Enter 发送')
  })
})
