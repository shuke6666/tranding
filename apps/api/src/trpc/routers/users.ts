import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { users } from '../../db/schema'
import { defineProcedure, defineRouter } from '../factory'

export const userRouter = defineRouter({
  list: defineProcedure
    .query(async ({ ctx: { db } }) => {
      const users = await db.query.users.findMany()
      return users
    }),

  create: defineProcedure
    .input(
      z.object({ name: z.string().min(2).max(100) }),
    )
    .mutation(async ({ input: { name }, ctx: { db } }) => {
      const [user] = await db.insert(users).values({ name }).returning()
      return user
    }),

  update: defineProcedure
    .input(
      z.object({
        id: z.number().min(1),
        name: z.string().optional(),
      }),
    )
    .mutation(async ({ input, ctx: { db } }) => {
      const { id, name } = input
      const [user] = await db.update(users).set({ name }).where(eq(users.id, id)).returning()
      return user
    }),

  remove: defineProcedure
    .input(z.number())
    .mutation(async ({ input: id, ctx: { db } }) => {
      const [deleted] = await db.delete(users).where(eq(users.id, id)).returning()
      return deleted
    }),
})
