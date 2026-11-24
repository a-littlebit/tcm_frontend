import { describe, expect, it } from 'vitest'
import { parseBlock } from './sse'

describe('parseBlock', () => {
  it('parses event name and json payload', () => {
    expect(parseBlock('event: done\ndata: {"message_id":"m1"}')).toEqual({
      type: 'done',
      data: { message_id: 'm1' }
    })
  })

  it('returns null for block without data', () => {
    expect(parseBlock('event: ping')).toBeNull()
  })

  it('returns null for malformed json', () => {
    expect(parseBlock('event: x\ndata: {oops')).toBeNull()
  })

  it('ignores comment lines', () => {
    expect(parseBlock(': keepalive\nevent: done\ndata: {}')).toEqual({
      type: 'done',
      data: {}
    })
  })
})
