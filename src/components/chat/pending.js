// 由 run 的即时状态推导本地临时气泡；不进 store、不写后端。
// 正式消息仍以快照 snapshot.messages 为唯一持久来源。
export function pendingFromRun(run, draftText = '') {
  // 跑完由已落库消息接管，临时气泡清空
  if (run.status === 'done') return []

  const runId = run.runId || ''
  const pending = []

  if (draftText) {
    pending.push({
      key: `pending-user-${runId}`,
      role: 'user',
      content: draftText,
      temp: true
    })
  }

  const tools = run.tools || []
  const hasContent = Boolean(run.text || tools.length)
  // assistant 气泡需要有运行中的 status；无 status 的 draft 阶段只出 user 气泡。
  const inFlight =
    run.status === 'streaming' ||
    (run.status && run.status !== 'idle' && hasContent)

  if (inFlight) {
    pending.push({
      key: `pending-assistant-${runId}`,
      role: 'assistant',
      temp: true,
      text: run.text || '',
      tools
    })
  }

  return pending
}
