import type { BinanceBookTicker, ThrottleConfig } from '../../constants'

export function useTickerHelpers<T extends BinanceBookTicker>(PUSH_INTERVAL: number = 1000, PRICE_THRESHOLD: number = 0.02) {
  const lastPushTicker: Record<string, T> = {}
  const throttleMap: Record<string, ThrottleConfig> = {}

  // 默认节流配置
  const defaultThrottleConfig: ThrottleConfig = {
    lastPushTime: 0,
    interval: PUSH_INTERVAL, // 每秒推送一次
    threshold: PRICE_THRESHOLD, // 价格变动阈值，单位：美元
  }
  // --------- 重制缓存ticker ---------
  function resetTicker(symbol?: string) {
    if (symbol) {
      delete lastPushTicker[symbol]
      delete throttleMap[symbol]
    } else {
      for (const k of Object.keys(lastPushTicker)) delete lastPushTicker[k]
      for (const k of Object.keys(throttleMap)) delete throttleMap[k]
    }
  }

  // --------- 判断是否推送ticker ---------
  function shouldPushTicker(
    symbol: string,
    current: T,
    configOverrides?: Partial<ThrottleConfig>,
  ): T | null {
    const now = Date.now()
    const last = lastPushTicker[symbol]
    const existingConfig = throttleMap[symbol]
    // 合并配置
    const config: ThrottleConfig = existingConfig
      ? { ...existingConfig, ...configOverrides }
      : { ...defaultThrottleConfig, ...configOverrides }

    // 计算是否价格变化超过阈值
    const priceChanged
      = !last
        || Math.abs(Number.parseFloat(current?.b) - Number.parseFloat(last?.b)) >= config.threshold
        || Math.abs(Number.parseFloat(current?.a) - Number.parseFloat(last?.a)) >= config.threshold
    // 计算是否时间间隔超过设定值
    const timePassed = now - config.lastPushTime >= config.interval

    if (priceChanged && timePassed) {
      lastPushTicker[symbol] = current
      config.lastPushTime = now
      throttleMap[symbol] = config
      return current
    }

    return null
  }

  return { shouldPushTicker, resetTicker }
}
