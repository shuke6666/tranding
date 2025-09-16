import type { InferSelectModel } from 'drizzle-orm'
import { integer, numeric, sqliteTable, text } from 'drizzle-orm/sqlite-core'
import { createInsertSchema, createSelectSchema } from 'drizzle-zod'
import z from 'zod'

export const trades = sqliteTable('trades', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  /** 交易对 */
  symbol: text('symbol').notNull(),
  /** 成交价格 */
  price: numeric({ mode: 'string' }),
  /** 成交量 */
  qty: numeric({ mode: 'string' }),
  /** 成交额 */
  quoteQty: numeric({ mode: 'string' }),
  /** 买方是否为挂单方 */
  isBuyerMaker: integer({ mode: 'boolean' }),
  /** 是否为 RPI 成交 */
  isRPITrade: integer({ mode: 'boolean' }),
  /** 成交时间 */
  time: integer('time', { mode: 'timestamp' }).$defaultFn(() => new Date()),
})

export const insertTrade = createInsertSchema(trades)

export const searchTrade = insertTrade.pick({
  symbol: true,
}).extend({
  limit: z.number(),
})

export type Trade = InferSelectModel<typeof trades>
