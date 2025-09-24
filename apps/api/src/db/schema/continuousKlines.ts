import type { InferSelectModel } from 'drizzle-orm'
import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core'
import { createInsertSchema } from 'drizzle-zod'
import z from 'zod'

// 永续合约，当季交割合约，次季交割合约
const types = ['PERPETUAL', 'CURRENT_QUARTER', 'NEXT_QUARTER'] as const

export const continuousKlines = sqliteTable('continuousKlines', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  /** 标的交易对 */
  pair: text('pair').notNull(),
  contractType: text('contract_type', { enum: types }).notNull(),
  /** 时间间隔 1m  3m  15m  1h 4h 1d 类型 */
  interval: text('interval').notNull(),
  startTime: integer('start_time', { mode: 'timestamp' }),
  endTime: integer('end_time', { mode: 'timestamp' }),
  data: text('data', { mode: 'json' }).notNull(),
})

export const insertContinuousKline = createInsertSchema(continuousKlines)

export const searchContinuousKline = insertContinuousKline.omit({ data: true }).extend({
  limit: z.number().min(10).max(1500).default(50).optional(),
})

export type ContinuousKline = InferSelectModel<typeof continuousKlines>
