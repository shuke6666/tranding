import EventEmitter from 'node:events'
import WebSocket from 'ws'
import { translateMessage } from '../utils/socket'

export interface ManagedWebSocketOptions {
  initialBackoffMs?: number
  maxBackoffMs?: number
  maxRetries?: number
  heartbeatIntervalMs?: number
  heartbeatTimeoutMs?: number
}

// eslint-disable-next-line unicorn/prefer-event-target
export class ManagedWebSocket extends EventEmitter {
  private ws?: WebSocket
  public readonly url: string
  private options: Required<ManagedWebSocketOptions>
  private retryCount = 0
  private reconnectTimer: NodeJS.Timeout | null = null
  private heartbeatTimer: NodeJS.Timeout | null = null
  private heartbeatTimeoutTimer: NodeJS.Timeout | null = null
  private manualClose = false
  private lastPongAt = 0
  private pendingMessages: string[] = []

  constructor(url: string, options: ManagedWebSocketOptions = {}) {
    super()
    this.url = url
    this.options = {
      initialBackoffMs: options.initialBackoffMs ?? 1000,
      maxBackoffMs: options.maxBackoffMs ?? 30_000,
      maxRetries: options.maxRetries ?? Infinity,
      heartbeatIntervalMs: options.heartbeatIntervalMs ?? 15_000,
      heartbeatTimeoutMs: options.heartbeatTimeoutMs ?? 10_000,
    }

    console.log(`Initializing ManagedWebSocket connection to ${url}`)
    this.manualClose = false
    this._connect()
  }

  private attachHandlers() {
    if (!this.ws) return
    this.ws.on('open', () => {
      this.retryCount = 0
      this.emit('open')
      // flush pending messages
      while (this.pendingMessages.length > 0 && this.ws && this.ws.readyState === WebSocket.OPEN) {
        const m = this.pendingMessages.shift()!
        try {
          this.ws.send(m)
        } catch (error) {
          console.error('Failed to flush pending message:', error)
          // put it back and break
          this.pendingMessages.unshift(m)
          break
        }
      }
      // start heartbeat
      this.startHeartbeat()
    })

    this.ws.on('message', data => this.emit('message', translateMessage(data)))
    this.ws.on('error', (error) => {
      console.error(`[ManagedWebSocket][error] url=${this.url}`, error)
      this.emit('error', error)
    })
    this.ws.on('close', (code, reason) => {
      try {
        const reasonText = reason ? reason.toString() : ''
        console.warn(`[ManagedWebSocket][close] url=${this.url} code=${code} reason=${reasonText} time=${new Date().toISOString()}`)
      } catch {
        console.warn('[ManagedWebSocket][close] url=', this.url, 'code=', code)
      }
      this.emit('close', code, reason)
      this.stopHeartbeat()
      if (!this.manualClose) this.scheduleReconnect()
    })

    // ws client supports 'pong' for heartbeat
    this.ws.on('pong', () => {
      this.lastPongAt = Date.now()
    })
  }

  private _connect() {
    if (this.ws && (this.ws.readyState === WebSocket.CONNECTING || this.ws.readyState === WebSocket.OPEN)) {
      return
    }

    console.log(`ManagedWebSocket connecting to ${this.url}`)
    this.ws = new WebSocket(this.url)
    this.attachHandlers()
  }

  private scheduleReconnect() {
    if (this.reconnectTimer) return
    if (this.retryCount >= this.options.maxRetries) {
      this.emit('failed', new Error('Max reconnect attempts reached'))
      return
    }

    const base = this.options.initialBackoffMs * Math.pow(2, this.retryCount)
    const delay = Math.min(base, this.options.maxBackoffMs)
    // add jitter
    const jitter = Math.floor(Math.random() * Math.min(1000, delay))
    const finalDelay = delay + jitter

    console.log(`ManagedWebSocket scheduled reconnect in ${finalDelay}ms (attempt ${this.retryCount + 1})`)
    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null
      this.retryCount += 1
      this.emit('reconnect', this.retryCount)
      this._connect()
    }, finalDelay)
  }

  private startHeartbeat() {
    this.stopHeartbeat()
    if (!this.ws) return
    this.lastPongAt = Date.now()
    this.heartbeatTimer = setInterval(() => {
      try {
        if (!this.ws) return
        // if no pong in timeout window, assume dead
        const elapsed = Date.now() - this.lastPongAt
        if (elapsed > this.options.heartbeatIntervalMs + this.options.heartbeatTimeoutMs) {
          console.warn('Heartbeat timeout, terminating socket')
          try {
            this.ws.terminate()
          } catch {}
          return
        }
        // send ping
        this.ws.ping()
        // set a timeout to check for pong (optional, covered by elapsed check)
        if (this.heartbeatTimeoutTimer) clearTimeout(this.heartbeatTimeoutTimer)
        this.heartbeatTimeoutTimer = setTimeout(() => {
          // nothing here; next interval will detect missed pong
        }, this.options.heartbeatTimeoutMs)
      } catch (error) {
        console.error('Heartbeat error:', error)
      }
    }, this.options.heartbeatIntervalMs)
  }

  private stopHeartbeat() {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer)
      this.heartbeatTimer = null
    }
    if (this.heartbeatTimeoutTimer) {
      clearTimeout(this.heartbeatTimeoutTimer)
      this.heartbeatTimeoutTimer = null
    }
  }

  // 发送，如果未就绪则抛错；可使用 queueMessage 来保证发送
  public send(data: any) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(data)
    } else {
      throw new Error('WebSocket not open')
    }
  }

  // 把消息放入待发送队列，在重连后会自动 flush
  public queueMessage(msg: string) {
    this.pendingMessages.push(msg)
  }

  public close(code?: number, data?: string) {
    this.manualClose = true
    this.stopHeartbeat()
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer)
      this.reconnectTimer = null
    }
    if (this.ws) {
      try {
        this.ws.close(code, data as any)
      } catch (error) {
        console.error('Error while closing WebSocket:', error)
      }
    }
  }

  public get readyState(): number {
    return this.ws ? this.ws.readyState : WebSocket.CLOSED
  }
}

// --- Data Source Manager ---

const wsClients = new Map<string, ManagedWebSocket>()

/**
 * 连接到一个 WebSocket 服务。如果已存在相同 URL 的连接，则复用它。
 * @param url - 完整的 WebSocket URL。
 * @param onOpen - 可选的回调函数，在连接成功打开后执行，可用于发送认证或订阅消息。
 * @returns ManagedWebSocket 实例。
 */
function connectWs(url: string, onOpen?: (ws: ManagedWebSocket) => void): ManagedWebSocket {
  const existingClient = wsClients.get(url)
  if (existingClient) {
    console.log(`Connection for URL "${url}" already exists.`)
    // 如果调用方提供了 onOpen 回调，确保在复用已存在的连接时也触发它：
    if (onOpen) {
      try {
        if (existingClient.readyState === WebSocket.OPEN) {
          setImmediate(() => {
            console.log(`Existing connection for ${url} is already open; invoking onOpen callback.`)
            onOpen(existingClient)
          })
        } else {
          const handleOpen = () => {
            console.log(`Existing connection for ${url} opened; invoking onOpen callback.`)
            onOpen(existingClient)
            existingClient.off('open', handleOpen)
          }
          existingClient.on('open', handleOpen)
        }
      } catch (error) {
        console.error('Error while handling existing client onOpen notification:', error)
      }
    }
    return existingClient
  }

  console.log(`Creating new managed connection for URL: ${url}`)
  const newClient = new ManagedWebSocket(url)
  wsClients.set(url, newClient)

  // Manager 监听 close 事件，用于自我清理
  newClient.on('close', () => {
    console.log(`Managed client for "${url}" closed. Removing from manager.`)
    wsClients.delete(url)
  })

  // 如果提供了 onOpen 回调，则在连接打开时执行它
  if (onOpen) {
    newClient.on('open', () => {
      console.log(`Connection opened for ${url}, executing onOpen callback.`)
      onOpen(newClient)
    })
  }

  return newClient
}

function getWsClient(url: string): ManagedWebSocket | undefined {
  return wsClients.get(url)
}

function disconnectWs(url: string) {
  const client = getWsClient(url)
  if (client) {
    client.close()
  } else {
    console.warn(`No active connection found for URL: ${url} to disconnect.`)
  }
}

function getAllWsClients(): Map<string, ManagedWebSocket> {
  return wsClients
}

/**
 * 使用 fetch API 发起 HTTP GET 请求。
 * @param url - 要请求的完整 URL。
 * @param params - URL 查询参数。
 * @returns 解析后的 JSON 数据。
 */
async function fetchHttp<T>(url: string, params: Record<string, string> = {}): Promise<T> {
  const urlWithParams = new URL(url)
  for (const [key, value] of Object.entries(params)) {
    urlWithParams.searchParams.append(key, value)
  }

  console.log(`Fetching HTTP data from: ${urlWithParams.toString()}`)

  try {
    const response = await fetch(urlWithParams.toString())

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    return (await response.json()) as T
  } catch (error) {
    console.error('Fetch failed:', error)
    throw error // 重新抛出错误，以便上层可以捕获
  }
}

export const dataSourceManager = {
  // WebSocket methods
  connectWs,
  getWsClient,
  disconnectWs,
  getAllWsClients,
  // HTTP method
  fetchHttp,
}
