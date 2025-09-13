import { eq } from 'drizzle-orm'
import z from 'zod'
import { insertOrder, order, updateOrder } from '../../db/schema'
import { defineProcedure, defineRouter } from '../factory'

export const orderRouter = defineRouter({
  list: defineProcedure.query(async ({ ctx: { db } }) => {
    const res = await db.query.order.findMany()
    return res
  }),

  create: defineProcedure.input(insertOrder).mutation(async ({ ctx: { db }, input }) => {
    const res = await db.insert(order).values(input).returning()
    return res
  }),

  delete: defineProcedure.input(z.number()).mutation(async ({ ctx: { db }, input }) => {
    const res = await db.delete(order).where(eq(order.orderId, input)).returning()
    return res
  }),

  update: defineProcedure.input(updateOrder).mutation(async ({ ctx: { db }, input }) => {
    if (!input.orderId) {
      throw new Error('orderId is required for updating an order')
    }
    const res = await db.update(order).set(input).from(order).where(eq(order.orderId, input.orderId)).returning()
    return res
  }),
})
