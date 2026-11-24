export function parseBlock(block) {
  let name = 'message'
  let data = ''
  for (const line of block.split('\n')) {
    if (line.startsWith('event:')) name = line.slice(6).trim()
    else if (line.startsWith('data:')) data += line.slice(5).trim()
  }
  if (!data) return null
  try {
    return { type: name, data: JSON.parse(data) }
  } catch {
    return null
  }
}

export async function readEventStream(response, onEvent) {
  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  for (;;) {
    const { value, done } = await reader.read()
    if (done) break
    buffer += decoder.decode(value, { stream: true })
    let index
    while ((index = buffer.indexOf('\n\n')) !== -1) {
      const event = parseBlock(buffer.slice(0, index))
      buffer = buffer.slice(index + 2)
      if (event) onEvent(event)
    }
  }
  buffer += decoder.decode()
  if (buffer.trim()) {
    const event = parseBlock(buffer)
    if (event) onEvent(event)
  }
}

export async function openStream(path, { method = 'GET', body } = {}) {
  const token = localStorage.getItem('tcm_token')
  const response = await fetch(path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    body: body ? JSON.stringify(body) : undefined
  })
  if (!response.ok) {
    let payload = null
    try {
      payload = await response.json()
    } catch {
      payload = null
    }
    const error = new Error(
      (payload && payload.error && payload.error.message) || '请求失败'
    )
    error.code = (payload && payload.error && payload.error.code) || 'internal'
    error.status = response.status
    throw error
  }
  return response
}
