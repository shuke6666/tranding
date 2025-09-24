import { eq } from 'drizzle-orm'
import { insertPremiumIndex, premiumIndexes, searchPremiumIndex, updatePremiumIndex } from '../../db/schema'
import { defineProcedure, defineRouter } from '../factory'

export const premiumIndexesRouter = defineRouter({

  list: defineProcedure.input(searchPremiumIndex).query(async ({ input, ctx: { db } }) => {
    const res = await db.query.premiumIndexes.findMany({
      where: input.symbol ? eq(premiumIndexes.symbol, input.symbol) : undefined,
      limit: input.limit,
    })
    return res
  }),
  create: defineProcedure.input(insertPremiumIndex).mutation(async ({ ctx: { db }, input }) => {
    const res = await db.insert(premiumIndexes).values(input).returning()
    return res
  }),
  update: defineProcedure.input(updatePremiumIndex).mutation(async ({ input, ctx: { db } }) => {
    if (!input.symbol) {
      throw new Error('symbol is required for updating a premium index')
    }
    await db.update(premiumIndexes).set(input).where(eq(premiumIndexes.symbol, input.symbol))
    const [res] = await db.select().from(premiumIndexes).where(eq(premiumIndexes.symbol, input.symbol))
    return res
  }),
})
