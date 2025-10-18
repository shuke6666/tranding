export interface BinanceBookTicker {
  u: number // 更新ID
  s: string // symbol
  b: string // bid price
  B: string // bid qty
  a: string // ask price
  A: string // ask qty
}

// 时间节流配置
export interface ThrottleConfig {
  lastPushTime: number
  interval: number // ms
  threshold: number // 价格变化阈值
}
