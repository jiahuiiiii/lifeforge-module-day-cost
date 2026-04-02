import { Icon } from '@iconify/react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import dayjs from 'dayjs'
import {
  Button,
  Card,
  ConfirmationModal,
  ContextMenu,
  ContextMenuItem,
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

import ModifyWishlistModal from '../../components/ModifyWishlistModal'

export default function Wishlist() {
  const { open } = useModalStore()

  const queryClient = useQueryClient()

  const [activeTab, setActiveTab] = useState<'to_buy' | 'bought'>('to_buy')

  const currencySymbol = useCurrencySymbol()

  const categoriesQuery = useQuery(
    forgeAPI.categories.list.queryOptions({ retry: false })
  )

  const wishlistQuery = useQuery(
    forgeAPI.wishlist.list
      .input({ status: activeTab })
      .queryOptions({ retry: false })
  )

  const totalEstimate = useMemo(
    () => (wishlistQuery.data ?? []).reduce((s, i) => s + (i.price ?? 0), 0),
    [wishlistQuery.data]
  )

  const categoryMap = useMemo(() => {
    const map = new Map<string, NonNullable<typeof categoriesQuery.data>[0]>()

    for (const cat of categoriesQuery.data ?? []) map.set(cat.id, cat)

    return map
  }, [categoriesQuery.data])

  const handleDelete = (id: string, name: string) => {
    open(ConfirmationModal, {
      title: 'Remove from Wishlist',
      description: `Are you sure you want to remove "${name}" from the wishlist?`,
      confirmationButton: 'delete',
      onConfirm: async () => {
        try {
          await forgeAPI.wishlist.remove.input({ id }).mutate({})
          queryClient.invalidateQueries({ queryKey: ['dayCost', 'wishlist'] })
        } catch {
          toast.error('Failed to remove wishlist item')
        }
      }
    })
  }

  return (
    <>
      <ModuleHeader
        actionButton={
          <Button
            className="hidden md:flex"
            icon="tabler:plus"
            namespace="apps.lifeforge$day-cost"
            onClick={() =>
              open(ModifyWishlistModal, {
                openType: 'create',
                categories: categoriesQuery.data ?? [],
                defaultStatus: activeTab
              })
            }
          >
            Add Item
          </Button>
        }
        icon="tabler:heart"
        namespace="apps.lifeforge$day-cost"
        title="wishlist"
        tKey="subsectionsTitleAndDesc"
      />

      {/* Tabs */}
      <div className="mb-4 flex gap-2">
        {(
          [
            { key: 'to_buy', label: 'To Buy', icon: 'tabler:shopping-cart' },
            {
              key: 'bought',
              label: 'Bought',
              icon: 'tabler:check'
            }
          ] as const
        ).map(tab => (
          <button
            key={tab.key}
            className={`flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-medium transition-all ${
              activeTab === tab.key
                ? 'bg-custom-500 text-white'
                : 'bg-bg-200 text-bg-500 hover:bg-bg-300 dark:bg-bg-700 dark:text-bg-300 dark:hover:bg-bg-600'
            }`}
            onClick={() => setActiveTab(tab.key)}
          >
            <Icon className="size-4" icon={tab.icon} />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Budget summary */}
      {(wishlistQuery.data?.length ?? 0) > 0 && (
        <div className="bg-bg-50 dark:bg-bg-800 mb-4 flex items-center justify-between rounded-xl px-4 py-3">
          <span className="text-bg-500 text-sm">Estimated total</span>
          <span className="text-bg-800 dark:text-bg-100 font-bold">
            {currencySymbol}
            {totalEstimate.toFixed(2)}
          </span>
        </div>
      )}

      <WithQuery query={wishlistQuery}>
        {items =>
          items.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 pb-8 sm:grid-cols-2 lg:grid-cols-3">
              {items.map(item => {
                const cat = item.category
                  ? categoryMap.get(item.category)
                  : null

                return (
                  <Card key={item.id} className="flex flex-col gap-3 p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="flex size-12 items-center justify-center rounded-xl">
                          <Icon
                            className="text-custom-500 size-7"
                            icon={item.icon || 'tabler:heart'}
                          />
                        </div>
                        <div>
                          <h3 className="text-bg-800 dark:text-bg-100 font-semibold">
                            {item.name}
                          </h3>
                          {cat && (
                            <span className="text-bg-400 flex items-center gap-1 text-xs">
                              <Icon className="size-3" icon={cat.icon} />
                              {cat.name}
                            </span>
                          )}
                        </div>
                      </div>
                      <ContextMenu>
                        <ContextMenuItem
                          icon="tabler:pencil"
                          label="Edit"
                          onClick={() =>
                            open(ModifyWishlistModal, {
                              openType: 'update',
                              initialData: item as any,
                              categories: categoriesQuery.data ?? [],
                              defaultStatus: activeTab
                            })
                          }
                        />
                        <ContextMenuItem
                          dangerous
                          icon="tabler:trash"
                          label="Remove"
                          onClick={() => handleDelete(item.id, item.name)}
                        />
                      </ContextMenu>
                    </div>

                    <div className="border-bg-200 dark:border-bg-700 border-t pt-3">
                      <p className="text-custom-500 text-xl font-bold">
                        {currencySymbol}
                        {item.price.toFixed(2)}
                      </p>
                      {item.estimated_date && (
                        <p className="text-bg-400 mt-1 flex items-center gap-1 text-xs">
                          <Icon className="size-3.5" icon="tabler:calendar" />
                          Est. {dayjs(item.estimated_date).format('YYYY-MM-DD')}
                        </p>
                      )}
                    </div>
                  </Card>
                )
              })}
            </div>
          ) : (
            <EmptyStateScreen
              icon="tabler:heart"
              message={{
                id: 'wishlist',
                namespace: 'apps.lifeforge$day-cost'
              }}
            />
          )
        }
      </WithQuery>

      <FAB
        onClick={() =>
          open(ModifyWishlistModal, {
            openType: 'create',
            categories: categoriesQuery.data ?? [],
            defaultStatus: activeTab
          })
        }
      />
    </>
  )
}
