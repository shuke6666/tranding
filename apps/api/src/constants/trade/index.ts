/**
 * 规范化后的成交数据（业务使用），将价格/数量转为 number，并使用可读字段名。
 */
export interface MarketTrade {
  /** 事件类型，固定为 'trade' */
  event: 'trade'
  /** 事件时间（毫秒时间戳） */
  eventTime: number
  /** 交易对（如 BTCUSDT） */
  symbol: string
  /** 成交 ID */
  tradeId: number
  /** 成交价格（数值） */
  price: number
  /** 成交数量（数值） */
  quantity: number
  /** 买方订单 ID */
  buyerOrderId: number
  /** 卖方订单 ID */
  sellerOrderId: number
  /** 成交时间（毫秒时间戳） */
  tradeTime: number
  /** 是否由做市方（maker）一侧成交 */
  isMaker: boolean
  /** 忽略字段（保留） */
  ignore: boolean
}
