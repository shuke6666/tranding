import EventEmitter from 'node:events'
import WebSocket from 'ws'

/**
 * ManagedWebSocket 是一个通用的包装类，它封装了原生的 WebSocket 客户端，
 * 并提供了 EventEmitter 接口，允许外部订阅事件。
 * @param url - 要连接的完整 WebSocket URL。
 */
// eslint-disable-next-line unicorn/prefer-event-target
export class ManagedWebSocket extends EventEmitter {
  private ws: WebSocket
  public readonly url: string

  constructor(url: string) {
    super()
    this.url = url
    console.log(`Initializing WebSocket connection to ${url}`)
    this.ws = new WebSocket(url)
    this.attachHandlers()
  }

  private translateMessage(data: WebSocket.Data) {
    let jsonData: any
    try {
      const jsonString = data.toString('utf8')
      jsonData = JSON.parse(jsonString)
    } catch (error) {
      console.error('Failed to parse WebSocket message as JSON:', error)
    }
    return jsonData
  }

  // 将原生 ws 客户端的事件转发到 EventEmitter
  private attachHandlers() {
    this.ws.on('open', () => this.emit('open'))
    this.ws.on('message', data => this.emit('message', this.translateMessage(data)))
    this.ws.on('error', error => this.emit('error', error))
    this.ws.on('close', (code, reason) => this.emit('close', code, reason))
  }

  // 代理常用方法
  public send(data: any) {
    this.ws.send(data)
  }

  public close(code?: number, data?: string) {
    this.ws.close(code, data as any)
  }

  // 代理只读属性
  public get readyState(): number {
    return this.ws.readyState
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
