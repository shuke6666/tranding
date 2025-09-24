import type { InferSelectModel } from 'drizzle-orm'
import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core'
import { createInsertSchema } from 'drizzle-zod'
import z from 'zod'

export const trickers = sqliteTable('trickers', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  symbol: text('symbol').unique(),
  /** 24小时价格变动 */
  priceChange: text('priceChange'),
  /** 24小时价格变动百分比 */
  priceChangePercent: text('priceChangePercent'),
  /** 24小时加权平均价 */
  weightedAvgPrice: text('weightedAvgPrice'),
  /** 最近一次成交价 */
  lastPrice: text('lastPrice'),
  /** 最近一次成交额 */
  lastQty: text('lastQty'),
  /** 24小时第一次成交价 */
  openPrice: text('openPrice'),
  /** 24小时最高价 */
  highPrice: text('highPrice'),
  /** 24小时最低价 */
  lowPrice: text('lowPrice'),
  /** 24小时成交量 */
  volume: text('volume'),
  /** 24 小时成交额 */
  quoteVolume: text('quoteVolume'),
  /** 24小时 第一笔交易时间 */
  openTime: integer('openTime', { mode: 'timestamp' }).notNull(),
  /** 24小时 最后一笔交易时间 */
  closeTime: integer('closeTime', { mode: 'timestamp' }).notNull(),
  /** 首次成交id */
  firstId: integer('firstId').notNull(),
  /** 最后成交id */
  lastId: integer('lastId').notNull(),
  /** 成交笔数 */
  count: integer('count').notNull(),
})
export const insertTricker = createInsertSchema(trickers)

export const searchTricker = insertTricker.pick({ symbol: true }).extend({
  limit: z.number().min(1).max(100).default(10).optional(),
})

export const updateTricker = insertTricker.partial()

export type Tricker = InferSelectModel<typeof trickers>
