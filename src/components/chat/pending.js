// 由 run 的即时状态推导本地临时气泡；不进 store、不写后端。
// 正式消息仍以快照 snapshot.messages 为唯一持久来源。
/**
 * 生成期间只展示基线之前的快照消息。
 * 后端会把本轮的 AI 消息（含 tool_calls）实时写进快照，而前端同时用 pending
 * 气泡渲染同一批工具；不截断就会出现两套工具卡。done 后 pending 清空，恢复全量。
 */
export function visibleMessages(messages, baseline, active) {
  if (!active || baseline === null || baseline === undefined) return messages
  return messages.slice(0, baseline)
}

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
