import type { TRPCService } from '@internal/api/trpc/types'
import {
  createTRPCClient,
  createWSClient,
  httpBatchLink,
  splitLink,
  wsLink,
} from '@trpc/client'
import superjson from 'superjson'

export type { InferTRPCInput, InferTRPCOutput } from '@internal/api/trpc/types'

const wsClient = createWSClient({
  url: import.meta.env.VITE_WS_URL,
})

export const trpc = createTRPCClient<TRPCService>({
  links: [
    splitLink({
      condition(op) {
        return op.type === 'subscription'
      },
      true: wsLink({
        client: wsClient,
        transformer: superjson,
      }),
      false: httpBatchLink({
        url: import.meta.env.VITE_API_URL,
        transformer: superjson,
      }),
    }),
  ],
})
