import type { InferSelectModel } from 'drizzle-orm'
import { integer, sqliteTable, text, unique } from 'drizzle-orm/sqlite-core'

export const currencies = sqliteTable('currencies', {
  symbol: integer('symbol').primaryKey(),
  name: text('name').notNull(),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().$defaultFn(() => new Date()),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull().$defaultFn(() => new Date()).$onUpdateFn(() => new Date()),
}, currency => [unique('unique_currency_name').on(currency.name)])

export type Currency = InferSelectModel<typeof currencies>
