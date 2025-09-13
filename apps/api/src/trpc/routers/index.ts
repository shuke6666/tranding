import { defineRouter } from '../factory'
import { klineRowRouter } from './klineRow'
import { orderRouter } from './order'
import { userRouter } from './users'

export const router = defineRouter({
  users: userRouter,
  orders: orderRouter,
  klineRows: klineRowRouter,
})
