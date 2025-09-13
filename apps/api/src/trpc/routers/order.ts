import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { insertOrder, orders, updateOrder } from '../../db/schema'
import { defineProcedure, defineRouter } from '../factory'

export const orderRouter = defineRouter({
  list: defineProcedure.query(async ({ ctx: { db } }) => {
    const res = await db.query.orders.findMany()
    return res
  }),

  create: defineProcedure.input(insertOrder).mutation(async ({ ctx: { db }, input }) => {
    const res = await db.insert(orders).values(input).returning()
    return res
  }),

  delete: defineProcedure.input(z.number()).mutation(async ({ ctx: { db }, input }) => {
    const res = await db.delete(orders).where(eq(orders.orderId, input)).returning()
    return res
  }),

  update: defineProcedure.input(updateOrder).mutation(async ({ ctx: { db }, input }) => {
    if (!input.orderId) {
      throw new Error('orderId is required for updating an order')
    }
    const res = await db.update(orders).set(input).from(orders).where(eq(orders.orderId, input.orderId)).returning()
    return res
  }),
})
