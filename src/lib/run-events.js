export function emptyRun() {
  return {
    runId: null,
    turn: 0,
    status: 'idle',
    text: '',
    tools: [],
    error: '',
    errorCode: ''
  }
}

export function applyEvent(run, event) {
  const next = { ...run, tools: [...run.tools] }
  const data = event.data || {}
  switch (event.type) {
    case 'run_started':
      next.runId = data.run_id || null
      next.turn = data.turn || next.turn
      next.status = 'streaming'
      break
    case 'turn_started':
      next.turn = data.turn || next.turn
      if (next.status === 'idle') next.status = 'streaming'
      break
    case 'message_delta':
      next.text += data.text || ''
      break
    case 'tool_call':
      next.tools.push({
        name: data.name || 'tool',
        argsSummary: data.args_summary || '',
        summary: '',
        status: 'running'
      })
      break
    case 'tool_result': {
      let index = -1
      for (let i = next.tools.length - 1; i >= 0; i -= 1) {
        if (next.tools[i].name === data.name && next.tools[i].status === 'running') {
          index = i
          break
        }
      }
      if (index !== -1) {
        next.tools[index] = {
          ...next.tools[index],
          summary: data.summary || '',
          status: data.ok === false ? 'error' : 'ok'
        }
      }
      break
    }
    case 'error':
      next.error = data.text || data.message || '生成失败'
      next.errorCode = data.code || ''
      break
    case 'done':
      next.status = 'done'
      break
    default:
      break
  }
  return next
}
