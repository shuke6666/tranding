import { serve } from '@hono/node-server'
import { trpcServer } from '@hono/trpc-server'
import { applyWSSHandler } from '@trpc/server/adapters/ws'
import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { secureHeaders } from 'hono/secure-headers'
import { WebSocketServer } from 'ws'
import { createHttpContext, createWsContext } from './trpc/context'
import { router } from './trpc/routers'

const app = new Hono()

// Middleware
app.use('*', cors())
app.use('*', secureHeaders())
app.use('/trpc/*', async (c, next) => {
  const clonedReq = c.req.raw.clone()
  try {
    const body = await clonedReq.json()
    console.log('Incoming tRPC request body:', body)
  } catch {
    console.log('Could not log tRPC request body. It might be empty or not JSON.')
    const textBody = await clonedReq.text()
    console.log('Request body as text:', textBody)
  }
  await next()
})
app.use(
  '/trpc/*',
  trpcServer({
    router,
    createContext: createHttpContext,
  }),
)

const server = serve(
  {
    fetch: app.fetch,
    port: 3030,
  },
  (info) => {
    console.log(`🚀 Server is running on http://localhost:${info.port}`)
  },
)

// Create WebSocket server
const wss = new WebSocketServer({ port: 8080 })
const handler = applyWSSHandler({
  wss,
  router,
  createContext: createWsContext,
})

// 监听进程信号，比如 pm2/Node 重启时通知客户端重连
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully')
  handler.broadcastReconnectNotification()
  wss.close()
  server.close((err) => {
    console.log('Server shut down')
    process.exit(err ? 1 : 0)
  })
})

console.log(' WebSocket Server is running')
