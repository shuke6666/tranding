import type { InferSelectModel } from 'drizzle-orm'
import { integer, numeric, sqliteTable, text } from 'drizzle-orm/sqlite-core'
import { createInsertSchema, createSelectSchema } from 'drizzle-zod'
import z from 'zod'

// 订单类型
export const orderType = ['LIMIT', 'MARKET', 'STOP', 'TAKE_PROFIT', 'STOP_MARKET', 'TAKE_PROFIT_MARKET', 'TRAILING_STOP_MARKET'] as const

// 持仓方向，单向持仓模式下非必填，默认且仅可填BOTH;在双向持仓模式下必填,且仅可选择 LONG 或 SHORT
export const positionSideType = ['LONG', 'SHORT', 'BOTH'] as const

export const orders = sqliteTable('orders', {
  /** 订单id */
  orderId: integer('id').primaryKey({ autoIncrement: true }),
  /** 交易对 */
  symbol: text('symbol').notNull(),
  /** 下单数量 */
  quantity: numeric('quantity'),
  /** 订单类型 */
  type: text('type', { enum: orderType }).notNull(),
  /** 原始订单类型 */
  origType: text('orig_type').notNull(),
  /** 订单委托价格 */
  price: numeric('price'),
  /** 触发价格 对`TRAILING_STOP_MARKET`无效 */
  stopPrice: numeric('stop_price'),
  /** 持仓方向  在双向持仓模式下必填,且仅可选择 LONG 或 SHORT */
  positionSide: text({ enum: positionSideType }).notNull(),
  /** 是否为强平单 触发后全部平仓 */
  closePosition: text('close_position'),
  /** 订单方向 BUY/SELL */
  side: text('side').notNull(),
  /** 订单状态 */
  status: text('status').notNull(),
  /** 订单创建时间 */
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().$defaultFn(() => new Date()),
  /** 订单修改时间 */
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull().$defaultFn(() => new Date()).$onUpdateFn(() => new Date()),
})

export const insertOrder = createInsertSchema(orders)

export const updateOrder = insertOrder.extend({ orderId: z.number() })

export type Order = InferSelectModel<typeof orders>
