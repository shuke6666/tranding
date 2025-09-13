import { defineRouter } from '../factory'
import { userRouter } from './users'

export const router = defineRouter({
  users: userRouter,
})
