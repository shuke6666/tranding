import type { InferSelectModel } from 'drizzle-orm'
import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core'
import { createInsertSchema } from 'drizzle-zod'
import z from 'zod'

export const klineRows = sqliteTable('klineRows', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  symbol: text('symbol').notNull(),
  /** 时间间隔 1m  3m  15m  1h 4h 1d 类型 */
  interval: text('interval').notNull(),
  startTime: integer('start_time', { mode: 'timestamp' }),
  endTime: integer('end_time', { mode: 'timestamp' }),
  data: text('data', { mode: 'json' }).notNull(),
})

export const insertKlineRow = createInsertSchema(klineRows)

export const searchKlineRow = insertKlineRow.omit({ data: true }).extend({
  limit: z.number().min(10).max(100).default(10).optional(),
})

export type KlineRow = InferSelectModel<typeof klineRows>
