import { Icon } from '@iconify/react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import dayjs from 'dayjs'
import {
  Button,
  EmptyStateScreen,
  FAB,
  ModuleHeader,
  WithQuery,
  useModalStore
} from 'lifeforge-ui'
import { useMemo, useState } from 'react'
import { toast } from 'react-toastify'

import useCurrencySymbol from '@/hooks/useCurrencySymbol'
import forgeAPI from '@/utils/forgeAPI'

import ItemCard from '../../components/ItemCard'
import ModifyCategoryModal from '../../components/ModifyCategoryModal'
import ModifyCurrencyModal from '../../components/ModifyCurrencyModal'
import ModifyItemModal from '../../components/ModifyItemModal'

export default function Dashboard() {
  const { open } = useModalStore()

  const queryClient = useQueryClient()

  const [selectedCategory, setSelectedCategory] = useState<string>('all')

  const currencySymbol = useCurrencySymbol()

  const categoriesQuery = useQuery(
    forgeAPI.categories.list.queryOptions({ retry: false })
  )

  const locationsQuery = useQuery(
    forgeAPI.locations.list.queryOptions({ retry: false })
  )

  const itemsQuery = useQuery(
    selectedCategory !== 'all'
      ? forgeAPI.items.list
          .input({ category: selectedCategory })
          .queryOptions({ retry: false })
      : forgeAPI.items.list.queryOptions({ retry: false })
  )

  const stats = useMemo(() => {
    const items = itemsQuery.data ?? []

    const totalValue = items.reduce((sum, item) => sum + (item.price ?? 0), 0)

    const count = items.length

    const totalDailyCost = items.reduce((sum, item) => {
      const days = dayjs().diff(dayjs(item.purchase_date), 'day') || 1

      return sum + (item.price ?? 0) / days
    }, 0)

    return { totalValue, count, totalDailyCost }
  }, [itemsQuery.data])

  const categories = useMemo(() => {
    const cats = categoriesQuery.data ?? []

    return [{ id: 'all', name: 'All', icon: 'tabler:stack-2' }, ...cats]
  }, [categoriesQuery.data])

  const handleAddItem = () => {
    open(ModifyItemModal, {
      openType: 'create',
      categories: categoriesQuery.data ?? [],
      locations: locationsQuery.data ?? []
    })
  }

  const handleAddCategory = () => {
    open(ModifyCategoryModal, { openType: 'create' })
  }

  const handleChangeCurrency = () => {
    open(ModifyCurrencyModal, {})
  }

  const handleDeleteItem = async (id: string) => {
    try {
      await forgeAPI.items.remove.input({ id }).mutate({})
      queryClient.invalidateQueries({ queryKey: ['dayCost', 'items'] })
    } catch {
      toast.error('Failed to delete item')
    }
  }

  const handleIncrementUsage = async (id: string) => {
    try {
      await forgeAPI.items.incrementUsage.input({ id }).mutate({})
      queryClient.invalidateQueries({ queryKey: ['dayCost', 'items'] })
    } catch {
      toast.error('Failed to update usage')
    }
  }

  return (
    <>
      <ModuleHeader
        actionButton={
          <div className="flex gap-2">
            <Button
              className="hidden md:flex"
              icon="tabler:currency-dollar"
              namespace="apps.lifeforge$day-cost"
              variant="tertiary"
              onClick={handleChangeCurrency}
            >
              Change Currency
            </Button>
            <Button
              className="hidden md:flex"
              icon="tabler:tag"
              namespace="apps.lifeforge$day-cost"
              variant="secondary"
              onClick={handleAddCategory}
            >
              Add Category
            </Button>
            <Button
              className="hidden md:flex"
              icon="tabler:plus"
              namespace="apps.lifeforge$day-cost"
              onClick={handleAddItem}
            >
              Add Item
            </Button>
          </div>
        }
        icon="tabler:home"
        namespace="apps.lifeforge$day-cost"
        title="dashboard"
        tKey="subsectionsTitleAndDesc"
      />

      {/* Stats Banner */}
      <div className="bg-custom-500 mb-6 flex flex-col gap-4 rounded-xl p-6 text-white shadow-lg">
        <div className="flex items-center gap-2">
          <Icon className="size-5 opacity-80" icon="tabler:package" />
          <span className="text-sm font-medium opacity-80">
            Physical Assets
          </span>
          <button
            className="ml-1 opacity-80 hover:opacity-100"
            onClick={() =>
              queryClient.invalidateQueries({ queryKey: ['dayCost'] })
            }
          >
            <Icon className="size-4" icon="tabler:refresh" />
          </button>
        </div>
        <div className="text-4xl font-bold">
          {currencySymbol}
          {stats.totalValue.toFixed(2)}
        </div>
        <div className="flex gap-6 text-sm">
          <span>
            Total Items: <span className="font-semibold">{stats.count}</span>
          </span>
          <span>
            Daily Avg:{' '}
            <span className="font-semibold">
              {currencySymbol}
              {stats.totalDailyCost.toFixed(2)}
            </span>
          </span>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {categories.map(cat => (
          <button
            key={cat.id}
            className={`flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-medium transition-all ${
              selectedCategory === cat.id
                ? 'bg-custom-500 text-white'
                : 'bg-bg-200 text-bg-500 hover:bg-bg-300 dark:bg-bg-700 dark:text-bg-300 dark:hover:bg-bg-600'
            }`}
            onClick={() => setSelectedCategory(cat.id)}
          >
            <Icon className="size-4" icon={(cat as any).icon ?? 'tabler:tag'} />
            {cat.name}
          </button>
        ))}
      </div>

      {/* Items Grid */}
      <WithQuery query={itemsQuery}>
        {items =>
          items.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 pb-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {items.map(item => (
                <ItemCard
                  key={item.id}
                  categories={categoriesQuery.data ?? []}
                  currencySymbol={currencySymbol}
                  item={item}
                  locations={locationsQuery.data ?? []}
                  onDelete={() => handleDeleteItem(item.id)}
                  onEdit={() =>
                    open(ModifyItemModal, {
                      openType: 'update',
                      initialData: item,
                      categories: categoriesQuery.data ?? [],
                      locations: locationsQuery.data ?? []
                    })
                  }
                  onIncrementUsage={() => handleIncrementUsage(item.id)}
                />
              ))}
            </div>
          ) : (
            <EmptyStateScreen
              icon="arcticons:me-lifestyle-routine"
              message={{
                id: 'items',
                namespace: 'apps.lifeforge$day-cost'
              }}
            />
          )
        }
      </WithQuery>

      <FAB onClick={handleAddItem} />
    </>
  )
}
