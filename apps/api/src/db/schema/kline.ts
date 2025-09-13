import type { InferSelectModel } from 'drizzle-orm'
import {
  integer,
  real,
  sqliteTable,
  text,
} from 'drizzle-orm/sqlite-core'

export const kline = sqliteTable('kline', {
  t: integer('t', { mode: 'timestamp' }).notNull(),
  T: integer('T', { mode: 'timestamp' }).notNull(),
  s: text('s').notNull(),
  i: text('i').notNull(),
  f: integer('f').notNull(),
  L: integer('L').notNull(),
  o: real('o').notNull(),
  c: real('c').notNull(),
  h: real('h').notNull(),
  l: real('l').notNull(),
  v: real('v').notNull(),
  n: integer('n').notNull(),
  x: integer('x', { mode: 'boolean' }).notNull(),
  q: real('q').notNull(),
  V: real('V').notNull(),
  Q: real('Q').notNull(),
})

export type Kline = InferSelectModel<typeof kline>
