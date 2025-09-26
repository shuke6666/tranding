import { defineRouter } from '../factory'
import { oneDayTickerRouter } from './24hrTicker'
import { klineRowRouter } from './klineRow'
import { orderRouter } from './order'
import { premiumIndexesRouter } from './premiumIndex'
import { subscriptionRouter } from './subscription'
import { tradesRouter } from './trades'
import { userRouter } from './users'

export const router = defineRouter({
  users: userRouter,
  orders: orderRouter,
  klineRows: klineRowRouter,
  trades: tradesRouter,
  premiumIndexes: premiumIndexesRouter,
  oneDayTicker: oneDayTickerRouter,
  subscription: subscriptionRouter,
})
