import { eq } from 'drizzle-orm'
import { insertKlineRow, klineRows, searchKlineRow } from '../../db/schema/klineRow'
import { defineProcedure, defineRouter } from '../factory'

export const klineRowRouter = defineRouter({

  create: defineProcedure.input(insertKlineRow).mutation(async ({ ctx: { db }, input }) => {
    const res = await db.insert(klineRows).values(input).returning()
    return res
  }),

  list: defineProcedure.input(searchKlineRow).query(async ({ ctx: { db }, input }) => {
    if (!input.symbol) {
      throw new Error('symbol is required')
    }
    const res = await db.query.klineRows.findMany({
      where: eq(klineRows.symbol, input.symbol),
      limit: input.limit,
    })
    return res
  }),

})
