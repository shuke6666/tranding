// /Users/shuke/Desktop/trading_develop/trading/apps/api/src/services/dataMapping.ts

import type { insertTrade, insertTricker } from '../db/schema'
import { z } from 'zod'

// --- Trade Mapping ---

// 1. 为第三方数据定义一个接口，增强代码可读性和类型安全
interface ThirdPartyTrade {
  s: string // Symbol
  p: string // Price
  q: string // Quantity
  T: number // Trade time (timestamp)
  m: boolean // Is buyer maker
  [key: string]: any
}

/**
 * 将第三方交易数据对象映射到我们的 'trades' 表 schema
 * @param thirdPartyTrade 从第三方 API 获取的原始交易对象
 * @returns 格式化后的对象，可直接用于 Drizzle 插入
 */
export function mapThirdPartyTrade(thirdPartyTrade: ThirdPartyTrade): z.infer<typeof insertTrade> {
  const price = Number.parseFloat(thirdPartyTrade.p)
  const quantity = Number.parseFloat(thirdPartyTrade.q)
  const quoteQuantity = price * quantity

  return {
    symbol: thirdPartyTrade.s,
    price: thirdPartyTrade.p,
    qty: thirdPartyTrade.q,
    quoteQty: String(quoteQuantity),
    isBuyerMaker: thirdPartyTrade.m,
    time: new Date(thirdPartyTrade.T),
    isRPITrade: false,
  }
}

// --- Ticker Mapping ---

// 1. 使用 Zod 定义第三方 ticker 数据 schema，用于运行时验证
export const thirdPartyTickerSchema = z.object({
  s: z.string(), // symbol
  p: z.string(), // priceChange
  P: z.string(), // priceChangePercent
  w: z.string(), // weightedAvgPrice
  c: z.string(), // lastPrice
  Q: z.string(), // lastQty
  o: z.string(), // openPrice
  h: z.string(), // highPrice
  l: z.string(), // lowPrice
  v: z.string(), // volume
  q: z.string(), // quoteVolume
  O: z.number(), // openTime
  C: z.number(), // closeTime
  F: z.number(), // firstId
  L: z.number(), // lastId
  n: z.number(), // count
})

// 2. 从 Zod schema 推断 TS 类型，不再需要手写 interface
export type ThirdPartyTicker = z.infer<typeof thirdPartyTickerSchema>

/**
 * 将第三方 ticker 数据对象映射到我们的 'trickers' 表 schema
 * @param thirdPartyTicker 经过验证的、符合 thirdPartyTickerSchema 的原始 ticker 对象
 * @returns 格式化后的对象，可直接用于 Drizzle 插入
 */
export function mapThirdPartyTicker(thirdPartyTicker: ThirdPartyTicker): z.infer<typeof insertTricker> {
  return {
    symbol: thirdPartyTicker.s,
    priceChange: thirdPartyTicker.p,
    priceChangePercent: thirdPartyTicker.P,
    weightedAvgPrice: thirdPartyTicker.w,
    lastPrice: thirdPartyTicker.c,
    lastQty: thirdPartyTicker.Q,
    openPrice: thirdPartyTicker.o,
    highPrice: thirdPartyTicker.h,
    lowPrice: thirdPartyTicker.l,
    volume: thirdPartyTicker.v,
    quoteVolume: thirdPartyTicker.q,
    openTime: new Date(thirdPartyTicker.O),
    closeTime: new Date(thirdPartyTicker.C),
    firstId: thirdPartyTicker.F,
    lastId: thirdPartyTicker.L,
    count: thirdPartyTicker.n,
  }
}

// 您可以为其他表（如 orders, klines 等）继续在这里添加更多的映射函数
