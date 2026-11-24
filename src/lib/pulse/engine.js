import { Engine } from './sdk'

let engine = null

export function getEngine() {
  if (engine) return engine
  engine = Engine.create()
  return engine
}

export function resetEngine() {
  try {
    if (engine && engine.destroy) engine.destroy()
  } catch {
    // 销毁失败不影响下次重建
  }
  engine = null
}
