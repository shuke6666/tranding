import { eq } from 'drizzle-orm'
import z from 'zod'
import { insertTrade, searchTrade, trades } from '../../db/schema'
import { defineProcedure, defineRouter } from '../factory'

export const tradesRouter = defineRouter({
  list: defineProcedure.input(searchTrade).query(async ({ ctx: { db }, input }) => {
    const res = await db.query.trades.findMany({
      where: eq(trades.symbol, input.symbol),
      limit: input.limit,
    })
    return res
  }),
  create: defineProcedure.input(z.array(insertTrade)).mutation(async ({ ctx: { db }, input }) => {
    const res = await db.insert(trades).values(input).returning()
    return res
  }),
})
