import { describe, it, expect } from 'vitest'
import { createSSRApp } from 'vue'
import { renderToString } from 'vue/server-renderer'
import Composer from './Composer.vue'

describe('Composer', () => {
  it('正常态渲染输入框与 Enter 提示', async () => {
    const html = await renderToString(createSSRApp(Composer, { disabled: false, frozen: false }))
    expect(html).toContain('textarea')
    expect(html).toContain('Enter 发送')
  })

  it('冻结态渲染新建会话提示', async () => {
    const html = await renderToString(createSSRApp(Composer, { disabled: true, frozen: true }))
    expect(html).toContain('会话已中断，请新建会话')
  })
})
