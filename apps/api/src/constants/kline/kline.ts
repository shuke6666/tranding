/**
 * 单根 K 线的详细信息（k 字段）
 *
 * 字段类型按交易所推送原始格式保留（价格/量通常是 string）
 */
export interface Kline {
  /** 这根K线的起始时间（毫秒时间戳） */
  t: number
  /** 这根K线的结束时间（毫秒时间戳） */
  T: number
  /** 交易对，例如 "BNBUSDT" */
  s: string
  /** K线间隔，例如 "1m", "5m" */
  i: string
  /** 这根K线期间第一笔成交ID */
  f: number | string
  /** 这根K线期间末一笔成交ID */
  L: number | string
  /** 这根K线期间第一笔成交价（字符串形式） */
  o: string
  /** 这根K线期间末一笔成交价（字符串形式） */
  c: string
  /** 这根K线期间最高成交价（字符串形式） */
  h: string
  /** 这根K线期间最低成交价（字符串形式） */
  l: string
  /** 这根K线期间成交量（字符串形式） */
  v: string
  /** 这根K线期间成交笔数（整数） */
  n: number
  /** 这根K线是否完结（是否已经开始下一根K线） */
  x: boolean
  /** 这根K线期间成交额（字符串形式） */
  q: string
  /** 主动买入的成交量（字符串形式） */
  V: string
  /** 主动买入的成交额（字符串形式） */
  Q: string
  /** 忽略参数（保留以兼容） */
  B?: string
}
