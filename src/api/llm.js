import http from './http'

/** 当前生效的模型配置；api_key 只回掩码，不回明文。 */
export function getLlmConfig() {
  return http.get('/me/llm-config')
}

/** base_url / model 必填；api_key 留空表示沿用已保存的那把。 */
export function saveLlmConfig({ base_url, model, api_key }) {
  return http.put('/me/llm-config', { base_url, model, api_key })
}

/** 清空自定义配置，回退到服务端环境变量里的默认模型。 */
export function clearLlmConfig() {
  return http.delete('/me/llm-config')
}
