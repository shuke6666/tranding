import { EventEmitter } from 'node:events'
import { observable } from '@trpc/server/observable'
import { z } from 'zod'
import { dataSourceManager } from '../../services/websocket'
import { defineProcedure, defineRouter } from '../factory'

// eslint-disable-next-line unicorn/prefer-event-target
const ee = new EventEmitter()

const BASE_WS_URL = 'wss://fstream.binance.com/ws'
const apiKey = 'bFFeZKjyzrkW7zqz4ALZmk'
let localSocket: any = null

// 模拟一个每秒更新的事件，用于 onTimeUpdate

export const subscriptionRouter = defineRouter({
  connect: defineProcedure.subscription(() => {
    return observable<string>((emit) => {
      localSocket = dataSourceManager.connectWs(BASE_WS_URL, (wsClient) => {
        console.log('WebSocket connected:', wsClient)
        emit.next(wsClient.readyState.toString())
      })
    })
  }),

  requests: defineProcedure
    .input(
      z.object({
        method: z.string(),
        params: z.array(z.string()),
      }),
    )
    .subscription(({ input }) => {
      return observable<string>((emit) => {
        console.log('------收到的订阅请求:', input)

        const subscriptionMessage = JSON.stringify({
          method: input.method,
          params: input.params,
          id: 1,
        })
        console.log(localSocket.readyState)

        if (localSocket && localSocket.readyState === 1) {
          console.log('发送订阅消息到第三方:', subscriptionMessage)
          localSocket.send(subscriptionMessage)
        } else {
          console.error('Local socket not ready.')
          emit.error(new Error('Backend socket not ready.'))
          return
        }

        const onMessage = (data: string) => {
          emit.next(data)
        }
        if (localSocket)
          localSocket.on('message', onMessage)
      })
    }),

  /**
   * 订阅一个每秒更新一次的服务器时间字符串
   */
  onTimeUpdate: defineProcedure.subscription(() => {
    return observable<string>((emit) => {
      const onUpdate = (data: string) => {
        emit.next(data)
      }
      ee.on('update', onUpdate)
      return () => {
        ee.off('update', onUpdate)
      }
    })
  }),
})

export { ee as subscriptionEventEmitter }
