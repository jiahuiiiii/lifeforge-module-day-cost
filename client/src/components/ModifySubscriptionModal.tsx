import { useMutation, useQueryClient } from '@tanstack/react-query'
import { FormModal, defineForm } from 'lifeforge-ui'
import type { InferInput } from 'shared'

import forgeAPI from '@/utils/forgeAPI'

type Category = {
  id: string
  name: string
  icon: string
}

type Subscription = {
  id: string
  name: string
  icon: string
  price: number
  billing_cycle: string
  next_billing_date: string
  category?: string
}

function ModifySubscriptionModal({
  onClose,
  data: { openType, initialData, categories }
}: {
  onClose: () => void
  data: {
    openType: 'create' | 'update'
    initialData?: Subscription
    categories: Category[]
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
      ? forgeAPI.subscriptions.create
      : forgeAPI.subscriptions.update.input({ id: initialData?.id ?? '' })
    ).mutationOptions({
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: ['dayCost', 'subscriptions']
        })
      }
    })
  )

  const { formProps } = defineForm<
    InferInput<typeof forgeAPI.subscriptions.create>['body']
  >({
    icon: openType === 'create' ? 'tabler:plus' : 'tabler:pencil',
    title: openType === 'create' ? 'Add Subscription' : 'Edit Subscription',
    onClose,
    submitButton: openType
  })
    .typesMap({
      name: 'text',
      icon: 'icon',
      price: 'number',
      billing_cycle: 'listbox',
      next_billing_date: 'datetime',
      category: 'listbox'
    })
    .setupFields({
      name: {
        icon: 'tabler:repeat',
        label: 'Service Name',
        placeholder: 'e.g. Netflix',
        required: true
      },
      icon: {
        label: 'Icon'
      },
      price: {
        icon: 'tabler:currency-dollar',
        label: 'Price',
        required: true
      },
      billing_cycle: {
        label: 'Billing Cycle',
        icon: 'tabler:calendar-repeat',
        multiple: false,
        options: [
          { value: 'monthly', text: 'Monthly' },
          { value: 'yearly', text: 'Yearly' }
        ]
      },
      next_billing_date: {
        icon: 'tabler:calendar',
        label: 'Next Billing Date',
        required: true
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
            billing_cycle: initialData.billing_cycle,
            next_billing_date: new Date(initialData.next_billing_date),
            category: initialData.category
          }
        : undefined
    )
    .autoFocusField('name')
    .onSubmit(async data => {
      await mutation.mutateAsync(data as any)
    })
    .build()

  return <FormModal {...formProps} />
}

export default ModifySubscriptionModal
