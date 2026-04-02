import { useMutation, useQueryClient } from '@tanstack/react-query'
import { FormModal, defineForm } from 'lifeforge-ui'
import type { InferInput } from 'shared'

import forgeAPI from '@/utils/forgeAPI'

type Category = {
  id: string
  name: string
  icon: string
}

type Location = {
  id: string
  name: string
  icon: string
}

type Item = {
  id: string
  name: string
  brand: string
  icon: string
  price: number
  purchase_date: string
  usage_count?: number
  category: string
  location?: string
  warranty_end_date?: string
  status?: string
  rating?: number
}

function ModifyItemModal({
  onClose,
  data: { openType, initialData, categories, locations = [], defaultLocation }
}: {
  onClose: () => void
  data: {
    openType: 'create' | 'update'
    initialData?: Item
    categories: Category[]
    locations?: Location[]
    defaultLocation?: string
  }
}) {
  const queryClient = useQueryClient()

  const categoryOptions = categories.map(c => ({
    value: c.id,
    text: c.name,
    icon: c.icon
  }))

  const locationOptions = locations.map(l => ({
    value: l.id,
    text: l.name,
    icon: (l as any).icon || 'tabler:box'
  }))

  const mutation = useMutation(
    (openType === 'create'
      ? forgeAPI.items.create
      : forgeAPI.items.update.input({ id: initialData?.id ?? '' })
    ).mutationOptions({
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['dayCost', 'items'] })
      }
    })
  )

  const { formProps } = defineForm<
    InferInput<typeof forgeAPI.items.create>['body']
  >({
    icon: openType === 'create' ? 'tabler:plus' : 'tabler:pencil',
    title: openType === 'create' ? 'Add Item' : 'Edit Item',
    onClose,
    submitButton: openType
  })
    .typesMap({
      name: 'text',
      brand: 'text',
      icon: 'icon',
      price: 'number',
      purchase_date: 'datetime',
      usage_count: 'number',
      category: 'listbox',
      location: 'listbox',
      warranty_end_date: 'datetime',
      status: 'listbox',
      rating: 'number'
    })
    .setupFields({
      name: {
        icon: 'tabler:package',
        label: 'Item Name',
        placeholder: 'e.g. Wool Sweater',
        required: true
      },
      brand: {
        icon: 'tabler:building-store',
        label: 'Brand',
        placeholder: 'e.g. Uniqlo'
      },
      icon: {
        label: 'Icon'
      },
      price: {
        icon: 'tabler:currency-dollar',
        label: 'Purchase Price',
        required: true
      },
      purchase_date: {
        icon: 'tabler:calendar',
        label: 'Purchase Date',
        required: true
      },
      usage_count: {
        icon: 'tabler:repeat',
        label: 'Times Used'
      },
      category: {
        label: 'Category',
        icon: 'tabler:tag',
        multiple: false,
        options: categoryOptions
      },
      ...(locationOptions.length > 0
        ? {
            location: {
              label: 'Location (Box)',
              icon: 'tabler:box',
              multiple: false,
              options: locationOptions
            }
          }
        : {}),
      warranty_end_date: {
        icon: 'tabler:shield-check',
        label: 'Warranty End Date'
      },
      status: {
        label: 'Status',
        icon: 'tabler:circle-check',
        multiple: false,
        options: [
          { value: 'active', text: 'Active', icon: 'tabler:check' },
          { value: 'sold', text: 'Sold', icon: 'tabler:cash' },
          { value: 'broken', text: 'Broken', icon: 'tabler:tool' }
        ]
      },
      rating: {
        icon: 'tabler:star',
        label: 'Rating (1-5)'
      }
    })
    .initialData(
      initialData
        ? {
            name: initialData.name,
            brand: initialData.brand,
            icon: initialData.icon,
            price: initialData.price,
            purchase_date: new Date(initialData.purchase_date),
            usage_count: initialData.usage_count,
            category: initialData.category,
            location: initialData.location,
            warranty_end_date: initialData.warranty_end_date
              ? new Date(initialData.warranty_end_date)
              : null,
            status: initialData.status,
            rating: initialData.rating
          }
        : { status: 'active', location: defaultLocation }
    )
    .autoFocusField('name')
    .onSubmit(async data => {
      await mutation.mutateAsync(data)
    })
    .build()

  return <FormModal {...formProps} />
}

export default ModifyItemModal
