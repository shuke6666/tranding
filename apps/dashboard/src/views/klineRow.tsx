import { useMutation, useQuery, useQueryClient } from '@tanstack/solid-query'
import { For, Match, Show, Switch } from 'solid-js'
import { trpc } from '@/libs/trpc'

export default function KlineRow() {
  const queryClient = useQueryClient()

  const klineRows = useQuery(() => ({
    queryKey: ['klineRows.list'],
    queryFn: () => trpc.klineRows.list.query({ symbol: 'BTCUSDT', limit: 10, interval: '1m' }),
  }))
  const trades = useQuery(() => ({
    queryKey: ['trades.list'],
    queryFn: () => trpc.trades.list.query({ symbol: 'BTCUSDT', limit: 10 }),
  }))
  const create = useMutation(() => ({
    mutationFn: (newData: any) => trpc.klineRows.create.mutate(newData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['klineRows.list'] })
    },
  }))
  const createTrades = useMutation(() => ({
    mutationFn: (newData: any) => {
      return trpc.trades.create.mutate(newData)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trades.list'] })
    },
  }))

  const handleCreateKlineRow = () => {
    const newData = {
      symbol: 'BTCUSDT',
      interval: '1m',
      data: [[1_757_752_080_000, '115782.20', '115810.90', '115782.10', '115810.80', '25.240', 1_757_752_139_999, '2922786.85000', 781, '21.402', '2478358.95060', '0'], [1_757_752_140_000, '115810.90', '115810.90', '115810.80', '115810.80', '24.571', 1_757_752_199_999, '2845588.59320', 505, '14.264', '1651926.67760', '0'], [1_757_752_200_000, '115810.90', '115811.00', '115810.80', '115811.00', '14.869', 1_757_752_259_999, '1721992.30980', 394, '11.406', '1320939.46150', '0'], [1_757_752_260_000, '115810.90', '115811.00', '115810.90', '115811.00', '12.321', 1_757_752_319_999, '1426906.97820', 309, '8.793', '1018326.12300', '0'], [1_757_752_320_000, '115810.90', '115838.60', '115808.40', '115838.50', '107.696', 1_757_752_379_999, '12472833.87570', 1420, '66.470', '7698267.00240', '0']],
    }
    create.mutate(newData)
  }
  const handleCreateTrades = () => {}

  return (
    <div class="flex flex-col h-full gap-4 p-4">
      <div class="flex justify-between items-center">
        <h1 class="text-2xl font-bold">klineRows</h1>
        <button
          class="w-fit p-2 border rounded-md"
          onClick={handleCreateKlineRow}
          disabled={create.isPending}
        >
          {create.isPending ? 'Creating...' : 'Create Kline Row'}
        </button>
      </div>
      <button onClick={handleCreateTrades}>
        createTrades
      </button>
      <div class="mt-4">
        <Switch>
          <Match when={klineRows.isLoading}>
            <p>Loading...</p>
          </Match>
          <Match when={klineRows.isError}>
            <p>
              An error occurred:
              {klineRows.error?.message}
            </p>
          </Match>
          <Match when={klineRows.isSuccess}>
            <Show
              when={klineRows.data && klineRows.data.length > 0}
              fallback={<p>No users found. Click the button to create one!</p>}
            >
              <div class="flex flex-col gap-2">
                <For each={klineRows.data}>
                  {kline => (
                    <div class="p-4 border rounded">
                      {JSON.stringify(kline.data)}
                    </div>
                  )}
                </For>
              </div>
            </Show>
          </Match>

        </Switch>

        <Show
          when={trades.data && trades.data.length > 0}
          fallback={<p>No users found. Click the button to create one!</p>}
        >
          <div class="flex flex-col gap-2">
            <For each={trades.data}>
              {trade => (
                <div class="p-4 border rounded">
                  {JSON.stringify(trade)}
                </div>
              )}
            </For>
          </div>
        </Show>
      </div>
    </div>
  )
}
