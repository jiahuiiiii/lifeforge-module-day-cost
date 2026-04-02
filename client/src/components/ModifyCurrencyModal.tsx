import { Icon } from '@iconify/react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ModalHeader } from 'lifeforge-ui'
import { useState } from 'react'

import CURRENCIES from '@/constants/currencies'
import forgeAPI from '@/utils/forgeAPI'

function ModifyCurrencyModal({ onClose }: { onClose: () => void }) {
  const queryClient = useQueryClient()

  const [search, setSearch] = useState('')

  const currencyQuery = useQuery(
    forgeAPI.currency.get.queryOptions({ retry: false })
  )

  const mutation = useMutation(
    forgeAPI.currency.set.mutationOptions({
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['dayCost', 'currency'] })
        onClose()
      }
    })
  )

  const currentCode = currencyQuery.data?.code ?? ''

  const filtered = CURRENCIES.filter(
    c =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.code.toLowerCase().includes(search.toLowerCase()) ||
      c.symbol.includes(search)
  )

  return (
    <div className="flex min-w-[28rem] flex-col">
      <ModalHeader
        icon="tabler:currency-dollar"
        title="Change Currency"
        onClose={onClose}
      />
      <div className="space-y-4 p-6">
        <div className="bg-bg-200/50 dark:bg-bg-700/50 relative flex items-center rounded-lg">
          <Icon
            className="text-bg-500 absolute left-3 size-5"
            icon="tabler:search"
          />
          <input
            autoFocus
            className="bg-transparent w-full py-3 pl-10 pr-4 text-sm outline-none"
            placeholder="Search currencies..."
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <div className="max-h-96 space-y-1 overflow-y-auto">
          {filtered.map(currency => {
            const isSelected = currency.code === currentCode

            return (
              <button
                key={currency.code}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors ${
                  isSelected
                    ? 'bg-custom-500/10 text-custom-500'
                    : 'hover:bg-bg-200 dark:hover:bg-bg-700'
                }`}
                disabled={mutation.isPending}
                onClick={() =>
                  mutation.mutate({
                    code: currency.code,
                    symbol: currency.symbol
                  })
                }
              >
                <span className="bg-bg-200/50 dark:bg-bg-700/50 flex size-10 shrink-0 items-center justify-center rounded-lg text-sm font-bold">
                  {currency.code}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-medium">{currency.name}</div>
                  <div className="text-bg-500 text-xs">
                    {currency.code} &middot; {currency.symbol}
                  </div>
                </div>
                {isSelected && (
                  <Icon
                    className="text-custom-500 size-5 shrink-0"
                    icon="tabler:check"
                  />
                )}
              </button>
            )
          })}
          {filtered.length === 0 && (
            <p className="text-bg-500 py-8 text-center text-sm">
              No currencies found
            </p>
          )}
        </div>
      </div>
    </div>
  )
}

export default ModifyCurrencyModal
