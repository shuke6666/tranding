import type { BinanceBookTicker } from '../../constants'
import { useTickerHelpers } from '../../hook/bussiness'

interface MyBookTicker extends BinanceBookTicker {
  timestamp?: number // 本地时间戳，单位毫秒
}

const { shouldPushTicker } = useTickerHelpers<BinanceBookTicker>(1000, 0.02)

const methodHandlers: Record<string, (msg: MyBookTicker) => MyBookTicker | null> = {
  bookTicker: (msg) => {
    const result = shouldPushTicker(msg.s, msg)
    if (result) {
      return result
    }
    return null
  },
}

export default methodHandlers
