import type WebSocket from 'ws'

export function translateMessage(data: WebSocket.Data) {
  let jsonData: any
  try {
    const jsonString = typeof data === 'string' ? data : data.toString('utf8')
    jsonData = JSON.parse(jsonString)
  } catch {
    // 非 JSON 消息也直接传递原始数据
    return data
  }
  return jsonData
}
