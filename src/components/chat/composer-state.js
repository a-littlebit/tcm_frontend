export function composerDisabled({ frozen = false, busy = false, status = '' } = {}) {
  return Boolean(frozen || busy || status === 'streaming')
}

export function composerHint(state = {}) {
  if (state.frozen) return '会话已中断，请新建会话'
  return composerDisabled(state) ? '正在生成…' : 'Enter 发送'
}
