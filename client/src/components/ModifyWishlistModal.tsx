import { useMutation, useQueryClient } from '@tanstack/react-query'
import { FormModal, defineForm } from 'lifeforge-ui'
import type { InferInput } from 'shared'

import forgeAPI from '@/utils/forgeAPI'

type Category = {
  id: string
  name: string
  icon: string
}

type WishlistItem = {
  id: string
  name: string
  icon: string
  price: number
  estimated_date?: string
  status: string
  category?: string
}

function ModifyWishlistModal({
  onClose,
  data: { openType, initialData, categories, defaultStatus }
}: {
  onClose: () => void
  data: {
    openType: 'create' | 'update'
    initialData?: WishlistItem
    categories: Category[]
    defaultStatus?: 'to_buy' | 'bought'
  }
}) {
  const queryClient = useQueryClient()

  const categoryOptions = categories.map(c => ({
    value: c.id,
    text: c.name,
    icon: c.icon
  }))

  const mutation = useMutation(
    (openType === 'create'
      ? forgeAPI.wishlist.create
      : forgeAPI.wishlist.update.input({ id: initialData?.id ?? '' })
    ).mutationOptions({
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['dayCost', 'wishlist'] })
      }
    })
  )

  const { formProps } = defineForm<
    InferInput<typeof forgeAPI.wishlist.create>['body']
  >({
    icon: openType === 'create' ? 'tabler:plus' : 'tabler:pencil',
    title: openType === 'create' ? 'Add to Wishlist' : 'Edit Wishlist Item',
    onClose,
    submitButton: openType
  })
    .typesMap({
      name: 'text',
      icon: 'icon',
      price: 'number',
      estimated_date: 'datetime',
      status: 'listbox',
      category: 'listbox'
    })
    .setupFields({
      name: {
        icon: 'tabler:heart',
        label: 'Item Name',
        placeholder: 'e.g. Nintendo Switch',
        required: true
      },
      icon: {
        label: 'Icon'
      },
      price: {
        icon: 'tabler:currency-dollar',
        label: 'Estimated Price',
        required: true
      },
      estimated_date: {
        icon: 'tabler:calendar',
        label: 'Target Date'
      },
      status: {
        label: 'Status',
        icon: 'tabler:list-check',
        multiple: false,
        options: [
          {
            value: 'to_buy',
            text: 'To Buy',
            icon: 'tabler:shopping-cart'
          },
          {
            value: 'bought',
            text: 'Bought',
            icon: 'tabler:check'
          }
        ]
      },
      category: {
        label: 'Category',
        icon: 'tabler:tag',
        multiple: false,
        options: categoryOptions
      }
    })
    .initialData(
      initialData
        ? {
            name: initialData.name,
            icon: initialData.icon,
            price: initialData.price,
            estimated_date: initialData.estimated_date
              ? new Date(initialData.estimated_date)
              : null,
            status: initialData.status,
            category: initialData.category
          }
        : { status: defaultStatus ?? 'to_buy' }
    )
    .autoFocusField('name')
    .onSubmit(async data => {
      await mutation.mutateAsync(data as any)
    })
    .build()

  return <FormModal {...formProps} />
}

export default ModifyWishlistModal
