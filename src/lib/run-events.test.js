import { describe, expect, it } from 'vitest'
import { applyEvent, emptyRun } from './run-events'

describe('applyEvent', () => {
  it('accumulates assistant text', () => {
    let run = applyEvent(emptyRun(), { type: 'message_delta', data: { text: '你好' } })
    run = applyEvent(run, { type: 'message_delta', data: { text: '，医生' } })
    expect(run.text).toBe('你好，医生')
  })

  it('tracks tool call lifecycle', () => {
    let run = applyEvent(emptyRun(), {
      type: 'tool_call',
      data: { name: 'recall_atoms', args_summary: '胃痛' }
    })
    expect(run.tools[0]).toMatchObject({ name: 'recall_atoms', status: 'running' })

    run = applyEvent(run, {
      type: 'tool_result',
      data: { name: 'recall_atoms', summary: '8 条', ok: true }
    })
    expect(run.tools[0]).toMatchObject({ status: 'ok', summary: '8 条' })
  })

  it('marks failed tool call', () => {
    let run = applyEvent(emptyRun(), { type: 'tool_call', data: { name: 'diagnose' } })
    run = applyEvent(run, {
      type: 'tool_result',
      data: { name: 'diagnose', summary: '证据不足', ok: false }
    })
    expect(run.tools[0].status).toBe('error')
  })

  it('records error and marks done', () => {
    let run = applyEvent(emptyRun(), { type: 'error', data: { text: '模型不可用' } })
    expect(run.error).toBe('模型不可用')
    run = applyEvent(run, { type: 'done', data: {} })
    expect(run.status).toBe('done')
  })

  it('captures run id and turn', () => {
    const run = applyEvent(emptyRun(), {
      type: 'run_started',
      data: { run_id: 'r1', turn: 2 }
    })
    expect(run).toMatchObject({ runId: 'r1', turn: 2, status: 'streaming' })
  })

  it('ignores unknown events', () => {
    const run = applyEvent(emptyRun(), { type: 'whatever', data: {} })
    expect(run).toEqual(emptyRun())
  })
})
