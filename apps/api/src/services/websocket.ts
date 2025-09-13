import EventEmitter from 'node:events'
import WebSocket from 'ws'

const BASE_WS_URL = 'wss://testnet.binancefuture.com/ws-fapi/v1'
const apiKey = 'bFFeZKjyzrkW7zqz4ALZmk'

/**
 * ManagedWebSocket 是一个包装类，它封装了原生的 WebSocket 客户端，
 * 并提供了 EventEmitter 接口，允许外部订阅事件。
 */
// eslint-disable-next-line unicorn/prefer-event-target
export class ManagedWebSocket extends EventEmitter {
  private ws: WebSocket
  public readonly streams: string

  constructor(streams: string) {
    super()
    this.streams = streams
    const fullWsUrl = `${BASE_WS_URL}${streams}`
    console.log(`Initializing WebSocket connection to ${fullWsUrl}`)
    this.ws = new WebSocket(fullWsUrl)
    this.attachHandlers()
  }

  // 将原生 ws 客户端的事件转发到 EventEmitter
  private attachHandlers() {
    this.ws.on('open', () => this.emit('open'))
    this.ws.on('message', data => this.emit('message', data))
    this.ws.on('error', error => this.emit('error', error))
    this.ws.on('close', (code, reason) => this.emit('close', code, reason))
  }

  // 代理常用方法
  public send(data: any) {
    this.ws.send(data)
  }

  public close(code?: number, data?: string) {
    this.ws.close(code, data)
  }

  // 代理只读属性
  public get readyState(): number {
    return this.ws.readyState
  }
}

// --- WebSocket Manager ---

const clients = new Map<string, ManagedWebSocket>()

function connect(streams: string): ManagedWebSocket {
  const existingClient = clients.get(streams)
  if (existingClient) {
    console.log(`Connection for streams "${streams}" already exists.`)
    return existingClient
  }

  console.log(`Creating new managed connection for streams: ${streams}`)
  const newClient = new ManagedWebSocket(streams)
  clients.set(streams, newClient)

  // Manager 监听 close 事件，用于自我清理
  newClient.on('close', () => {
    console.log(`Managed client for "${streams}" closed. Removing from manager.`)
    clients.delete(streams)
  })

  // 认证逻辑现在也可以在这里处理
  newClient.on('open', () => {
    console.log(`Connection opened for ${streams}, sending auth.`)
    newClient.send(JSON.stringify({ action: 'auth', params: apiKey }))
  })

  return newClient
}

function getClient(streams: string): ManagedWebSocket | undefined {
  return clients.get(streams)
}

function disconnect(streams: string) {
  const client = getClient(streams)
  if (client) {
    client.close()
  } else {
    console.warn(`No active connection found for streams: ${streams} to disconnect.`)
  }
}

function getAllClients(): Map<string, ManagedWebSocket> {
  return clients
}

export const websocketManager = {
  connect,
  getClient,
  disconnect,
  getAllClients,
}
