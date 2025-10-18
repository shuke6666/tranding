import { serve } from '@hono/node-server'
import { trpcServer } from '@hono/trpc-server'
import { applyWSSHandler } from '@trpc/server/adapters/ws'
import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { secureHeaders } from 'hono/secure-headers'
import { WebSocketServer } from 'ws'
import { createHttpContext, createWsContext } from './trpc/context'
import { router } from './trpc/routers'
import { translateMessage } from './utils/socket'

// HTTP + tRPC (REST 入口) ----------------------------
const app = new Hono()
app.use('*', cors())
app.use('*', secureHeaders())
app.use('/trpc/*', trpcServer({ router, createContext: createHttpContext }))

const server = serve(
  {
    fetch: app.fetch,
    port: 3030,
  },
  info => console.log(`🚀 HTTP Server running on http://localhost:${info.port}`),
)

// WebSocket (tRPC) -----------------------------
const wssTrpc = new WebSocketServer({ port: 8080 })
wssTrpc.on('connection', (ws) => {
  // 主动回应客户端连接成功
  ws.send(JSON.stringify({
    type: 'connection',
    status: 'open',
    message: 'WebSocket connection established successfully',
    timestamp: Date.now(),
  }))
})
applyWSSHandler({
  wss: wssTrpc,
  router,
  createContext: createWsContext,
})

// WebSocket (custom ping/pong)  ----------------------------
const wssRaw = new WebSocketServer({ port: 8081 })
wssRaw.on('connection', (ws) => {
  // 主动回应客户端连接成功
  ws.send(JSON.stringify({
    type: 'connection',
    status: 'open',
    message: 'WebSocket connection established successfully',
    timestamp: Date.now(),
  }))

  ws.on('message', (data) => {
    const content = translateMessage(data)
    if (content.method === 'ping') {
      ws.send(JSON.stringify({
        type: 'pong',
        timestamp: Date.now(),
      }))
    }
  })

  ws.on('close', () => console.log('❌ Raw WebSocket closed'))
})

// close
process.on('SIGTERM', () => {
  console.log('🧹 SIGTERM received, shutting down gracefully')
  wssTrpc.close()
  wssRaw.close()
  server.close(() => {
    console.log('✅ All servers closed')
    process.exit(0)
  })
})
