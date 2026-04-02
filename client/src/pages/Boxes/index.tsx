import { Icon } from '@iconify/react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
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
import { useState } from 'react'
import { toast } from 'react-toastify'

import useCurrencySymbol from '@/hooks/useCurrencySymbol'
import forgeAPI from '@/utils/forgeAPI'

import ItemCard from '../../components/ItemCard'
import ModifyItemModal from '../../components/ModifyItemModal'
import ModifyLocationModal from '../../components/ModifyLocationModal'

type SelectedLocation = {
  id: string
  name: string
  icon: string
}

export default function Boxes() {
  const { open } = useModalStore()

  const queryClient = useQueryClient()

  const currencySymbol = useCurrencySymbol()

  const [selectedLocation, setSelectedLocation] =
    useState<SelectedLocation | null>(null)

  const locationsQuery = useQuery(
    forgeAPI.locations.list.queryOptions({ retry: false })
  )

  const itemsQuery = useQuery(
    forgeAPI.items.list.queryOptions({ retry: false })
  )

  const categoriesQuery = useQuery(
    forgeAPI.categories.list.queryOptions({ retry: false })
  )

  const getItemCount = (locationId: string) =>
    (itemsQuery.data ?? []).filter(item => item.location === locationId).length

  const handleDeleteBox = (id: string, name: string) => {
    open(ConfirmationModal, {
      title: 'Delete Box',
      description: `Are you sure you want to delete "${name}"? Items in this box will not be deleted.`,
      confirmationButton: 'delete',
      onConfirm: async () => {
        try {
          await forgeAPI.locations.remove.input({ id }).mutate({})
          queryClient.invalidateQueries({ queryKey: ['dayCost', 'locations'] })
        } catch {
          toast.error('Failed to delete location')
        }
      }
    })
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

  const handleAddItem = () => {
    open(ModifyItemModal, {
      openType: 'create',
      categories: categoriesQuery.data ?? [],
      locations: locationsQuery.data ?? [],
      defaultLocation: selectedLocation?.id
    })
  }

  if (selectedLocation) {
    const locationItems = (itemsQuery.data ?? []).filter(
      item => item.location === selectedLocation.id
    )

    return (
      <>
        <ModuleHeader
          actionButton={
            <div className="flex gap-2">
              <Button
                className="hidden md:flex"
                icon="tabler:arrow-left"
                namespace="apps.lifeforge$day-cost"
                variant="secondary"
                onClick={() => setSelectedLocation(null)}
              >
                Back to Boxes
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
          icon={selectedLocation.icon || 'tabler:box'}
          namespace="apps.lifeforge$day-cost"
          title={selectedLocation.name}
        />

        {locationItems.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 pb-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {locationItems.map(item => (
              <ItemCard
                key={item.id}
                categories={categoriesQuery.data ?? []}
                currencySymbol={currencySymbol}
                item={item}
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
            icon="tabler:package-off"
            message={{
              id: 'boxItems',
              namespace: 'apps.lifeforge$day-cost'
            }}
          />
        )}

        <FAB onClick={handleAddItem} />
      </>
    )
  }

  return (
    <>
      <ModuleHeader
        actionButton={
          <Button
            className="hidden md:flex"
            icon="tabler:plus"
            namespace="apps.lifeforge$day-cost"
            onClick={() => open(ModifyLocationModal, { openType: 'create' })}
          >
            Add Box
          </Button>
        }
        icon="tabler:box"
        namespace="apps.lifeforge$day-cost"
        title="boxes"
        tKey="subsectionsTitleAndDesc"
      />

      <WithQuery query={locationsQuery}>
        {locations =>
          locations.length > 0 ? (
            <div className="grid grid-cols-2 gap-4 pb-8 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {locations.map(loc => (
                <Card
                  key={loc.id}
                  className="relative flex cursor-pointer flex-col items-center gap-3 p-6 transition-shadow hover:shadow-md"
                  onClick={() =>
                    setSelectedLocation({
                      id: loc.id,
                      name: loc.name,
                      icon: (loc as any).icon || 'tabler:box'
                    })
                  }
                >
                  <div className="flex size-16 items-center justify-center rounded-2xl">
                    <Icon
                      className="text-custom-500 size-10"
                      icon={(loc as any).icon || 'tabler:box'}
                    />
                  </div>
                  <div className="text-center">
                    <h3 className="text-bg-800 dark:text-bg-100 font-semibold">
                      {loc.name}
                    </h3>
                    <p className="text-bg-400 text-xs">
                      {getItemCount(loc.id)} items
                    </p>
                  </div>
                  <div
                    className="absolute top-2 right-2"
                    onClick={e => e.stopPropagation()}
                  >
                    <ContextMenu>
                      <ContextMenuItem
                        icon="tabler:pencil"
                        label="Edit"
                        onClick={() =>
                          open(ModifyLocationModal, {
                            openType: 'update',
                            initialData: loc as any
                          })
                        }
                      />
                      <ContextMenuItem
                        dangerous
                        icon="tabler:trash"
                        label="Delete"
                        onClick={() => handleDeleteBox(loc.id, loc.name)}
                      />
                    </ContextMenu>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <EmptyStateScreen
              icon="tabler:box"
              message={{
                id: 'locations',
                namespace: 'apps.lifeforge$day-cost'
              }}
            />
          )
        }
      </WithQuery>

      <FAB onClick={() => open(ModifyLocationModal, { openType: 'create' })} />
    </>
  )
}
