import { eq, inArray } from 'drizzle-orm'
import z from 'zod'
import { insertTricker, searchTricker, trickers } from '../../db/schema'
import { defineProcedure, defineRouter } from '../factory'

// 24小时价格变动情况
export const oneDayTickerRouter = defineRouter({
  list: defineProcedure.input(searchTricker).query(async ({ input, ctx: { db } }) => {
    const res = await db.query.trickers.findMany({
      where: input.symbol ? eq(trickers.symbol, input.symbol) : undefined,
      limit: input.limit,
    })
    return res
  }),
  listBySymbol: defineProcedure.input(z.array(z.string().min(1))).query(async ({ input, ctx: { db } }) => {
    if (input.length === 0) throw new Error('Input array is empty')
    const res = await db.select().from(trickers).where(inArray(trickers.symbol, input))
    return res
  }),
  create: defineProcedure.input(insertTricker).mutation(async ({ ctx: { db }, input }) => {
    const res = await db.insert(trickers).values(input).returning()
    return res
  }),
})
