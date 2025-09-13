enum KLINE_ROW {
  OpenTime = 0, // 开始时间 (ms)
  Open = '1', // 开盘价
  High = '2', // 最高价
  Low = '3', // 最低价
  Close = '4', // 收盘价
  Volume = '5', // 成交量
  CloseTime = 8, // 结束时间 (ms)
  QuoteAssetVolume = '7', // 成交额
  NumberOfTrades = 9, // 成交笔数
  TakerBuyBaseAssetVolume = '9', // 主动买入量
  TakerBuyQuoteAssetVolume = '10', // 主动买入额
  Ignore = '11', // 无用字段
}

export type klineRowType = [
  KLINE_ROW.OpenTime,
  KLINE_ROW.Open,
  KLINE_ROW.High,
  KLINE_ROW.Low,
  KLINE_ROW.Close,
  KLINE_ROW.Volume,
  KLINE_ROW.CloseTime,
  KLINE_ROW.QuoteAssetVolume,
  KLINE_ROW.NumberOfTrades,
  KLINE_ROW.TakerBuyBaseAssetVolume,
  KLINE_ROW.TakerBuyQuoteAssetVolume,
  KLINE_ROW.Ignore,
]
