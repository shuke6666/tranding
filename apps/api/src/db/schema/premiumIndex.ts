import type { InferSelectModel } from 'drizzle-orm'
import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core'
import { createInsertSchema } from 'drizzle-zod'
import z from 'zod/v4'
// 最新标记价格和资金费率

export const premiumIndexes = sqliteTable('premiumIndexes', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  symbol: text('symbol').unique(),
  /** 最新标记价格 */
  markPrice: text('markPrice'),
  /** 最新指数价格 */
  indexPrice: text('indexPrice'),
  /** 标的资产基础利率 */
  interestRate: text('interestRate'),
  /** 最近更新的资金费率 */
  lastFundingRate: text('lastFundingRate'),
  /** 预估结算价,仅在交割开始前最后一小时有意义 */
  estimatedSettlePrice: text('estimatedSettlePrice'),
  /** 下次资金费时间 */
  nextFundingTime: integer('nextFundingTime', { mode: 'timestamp' }).notNull(),
  /** 更新时间 */
  time: integer('time', { mode: 'timestamp' }).$defaultFn(() => new Date()),
})
export const insertPremiumIndex = createInsertSchema(premiumIndexes)

export const searchPremiumIndex = insertPremiumIndex.pick({ symbol: true }).extend({
  limit: z.number().min(1).max(100).default(10).optional(),
})

export const updatePremiumIndex = insertPremiumIndex.partial()

export type PremiumIndex = InferSelectModel<typeof premiumIndexes>
