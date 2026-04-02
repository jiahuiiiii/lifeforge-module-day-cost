import { useQuery } from '@tanstack/react-query'

import forgeAPI from '@/utils/forgeAPI'

export default function useCurrencySymbol() {
  const currencyQuery = useQuery(
    forgeAPI.currency.get.queryOptions({ retry: false })
  )

  return currencyQuery.data?.symbol ?? '$'
}
