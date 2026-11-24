import http from './http'

export const getCapabilities = () => http.get('/capabilities')

export const analyzeTongue = (file) => {
  const form = new FormData()
  form.append('file', file, file.name || 'tongue.jpg')
  // 不手动设 Content-Type：交给浏览器带 boundary
  return http.post('/tongue/analyze', form, { timeout: 60000 })
}
