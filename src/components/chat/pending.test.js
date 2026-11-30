import { describe, it, expect } from 'vitest'
import { pendingFromRun } from './pending'

describe('pending bubbles', () => {
  it('send 后立刻有 user 气泡', () => {
    expect(pendingFromRun({ runId: 'r1', text: '胃痛' }, '胃痛')).toEqual([
      { key: 'pending-user-r1', role: 'user', content: '胃痛', temp: true }
    ])
  })

  it('运行中 assistant 气泡包含文本与工具卡', () => {
    const run = { runId: 'r1', status: 'streaming', text: '我先确认一下',
                  tools: [{ name: 'recall_atoms', status: 'running' }] }
    const list = pendingFromRun(run, '胃痛')
    const assistant = list.find((m) => m.role === 'assistant')
    expect(assistant.text).toBe('我先确认一下')
    expect(assistant.tools).toHaveLength(1)
  })

  it('done 后 pending 清空；error 时保留', () => {
    expect(pendingFromRun({ runId: 'r1', status: 'done' }, '胃痛')).toEqual([])
    const list = pendingFromRun({ runId: 'r1', status: 'error', error: '失败' }, '胃痛')
    expect(list.length).toBeGreaterThan(0)
  })
})

import { visibleMessages } from './pending'

describe('visibleMessages', () => {
  const snapshot = [
    { id: 'old-1', role: 'user', content: '上一轮' },
    { id: 'old-2', role: 'assistant', content: '上一轮回复' },
    { id: 'live-user', role: 'user', content: '本轮' },
    { id: 'live-ai', role: 'assistant', content: '', tool_calls: [{ name: 'recall_atoms' }] }
  ]

  it('生成中只显示基线之前的消息，避免工具卡重复', () => {
    expect(visibleMessages(snapshot, 2, true)).toEqual(snapshot.slice(0, 2))
  })

  it('跑完后显示全量快照消息', () => {
    expect(visibleMessages(snapshot, 2, false)).toEqual(snapshot)
  })
})
