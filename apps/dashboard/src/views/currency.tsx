import type { InferTRPCInput } from '@/libs/trpc'
import type { Tricker } from 'node_modules/@internal/api/src/db/schema'
import { useMutation, useQuery, useQueryClient } from '@tanstack/solid-query'
import { For, Show } from 'solid-js'
import { trpc } from '@/libs/trpc'

function Currency() {
  const queryClient = useQueryClient()

  const currency = useQuery(() => ({
    queryKey: ['currency.list'],
    queryFn: () => trpc.premiumIndexes.list.query({
      limit: 10,
    }),
  }))
  const oneDayTicker = useQuery(() => ({
    queryKey: ['oneDayTicker.list'],
    queryFn: () => trpc.oneDayTicker.list.query({
      limit: 10,
    }),
  }))
  const tickerCreate = useMutation(() => ({
    mutationFn: (newData: InferTRPCInput<'oneDayTicker.create'>) => trpc.oneDayTicker.create.mutate(newData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['oneDayTicker.list'] })
    },
    onError(error, variables, context) {
      console.error('Error creating kline row:', error, variables, context)
    },
  }))
  const create = useMutation(() => ({
    mutationFn: (newData: InferTRPCInput<'premiumIndexes.create'>) => trpc.premiumIndexes.create.mutate(newData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['klineRows.list'] })
    },
    onError(error, variables, context) {
      console.error('Error creating kline row:', error, variables, context)
    },
  }))
  const handleCreate = () => {
    fetch('https://fapi.binance.com/fapi/v1/ticker/24hr', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    }).then(async (res) => {
      if (res.ok) {
        const data = await res.json()
        const list = data.map((item: Tricker) => ({
          ...item,
          closeTime: new Date(item.closeTime),
          openTime: new Date(item.openTime),
        }))
        for (const key in list) {
          tickerCreate.mutate(list[key])
        }
      }
    })
  }
  return (
    <div class="w-full h-full px-4">
      <div class="w-full flex justify-between items-center">
        <div>Currency List</div>
        <div class="flex gap-2 justify-between items-center">
          <button
            class="w-fit p-2 border rounded-md"
            disabled={create.isPending}
          >
            search
          </button>
          {' '}
          <button
            class="w-fit p-2 border rounded-md"
            onClick={handleCreate}
            disabled={create.isPending}
          >
            create
          </button>
        </div>

      </div>
      <div class="w-full">
        <Show
          when={currency.data && currency.data.length > 0}
          fallback={<p>No users found. Click the button to create one!</p>}
        >
          <div class="flex flex-col gap-2">
            <For each={currency.data}>
              {kline => (
                <div class="p-4 border rounded">
                  {JSON.stringify(kline.id)}
                </div>
              )}
            </For>
          </div>
        </Show>
      </div>
    </div>
  )
}

export default Currency
