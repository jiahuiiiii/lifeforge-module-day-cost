import { useMutation, useQueryClient } from '@tanstack/react-query'
import { FormModal, defineForm } from 'lifeforge-ui'
import type { InferInput } from 'shared'

import forgeAPI from '@/utils/forgeAPI'

type Item = {
  id: string
  name: string
  icon: string
  brand: string
}

type WishlistItem = {
  id: string
  name: string
  icon: string
}

type ItemLog = {
  id: string
  items: string[]
  log_date: string
  content: string
  sentiment?: string
}

function ModifyItemLogModal({
  onClose,
  data: { openType, initialData, items, wishlistItems }
}: {
  onClose: () => void
  data: {
    openType: 'create' | 'update'
    initialData?: ItemLog
    items: Item[]
    wishlistItems: WishlistItem[]
  }
}) {
  const queryClient = useQueryClient()

  const ownedOptions = items.map(i => ({
    value: i.id,
    text: i.brand ? `${i.brand} ${i.name}` : i.name,
    icon: i.icon || 'tabler:package'
  }))

  const wishlistOptions = wishlistItems.map(i => ({
    value: `wishlist:${i.id}`,
    text: `${i.name} · Wishlist`,
    icon: i.icon || 'tabler:heart'
  }))

  const allOptions = [...ownedOptions, ...wishlistOptions]

  const mutation = useMutation(
    (openType === 'create'
      ? forgeAPI.itemLogs.create
      : forgeAPI.itemLogs.update.input({ id: initialData?.id ?? '' })
    ).mutationOptions({
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['dayCost', 'itemLogs'] })
      }
    })
  )

  const { formProps } = defineForm<
    InferInput<typeof forgeAPI.itemLogs.create>['body']
  >({
    icon: openType === 'create' ? 'tabler:plus' : 'tabler:pencil',
    title: openType === 'create' ? 'Add Journal Entry' : 'Edit Journal Entry',
    onClose,
    submitButton: openType
  })
    .typesMap({
      items: 'listbox',
      log_date: 'datetime',
      content: 'textarea',
      sentiment: 'listbox'
    })
    .setupFields({
      items: {
        label: 'Items',
        icon: 'tabler:package',
        multiple: true,
        options: allOptions
      },
      log_date: {
        icon: 'tabler:calendar',
        label: 'Date',
        required: true
      },
      content: {
        icon: 'tabler:note',
        label: 'Your Thoughts',
        placeholder: 'Write about your experience with this item...',
        required: true
      },
      sentiment: {
        label: 'Feeling',
        icon: 'tabler:mood-happy',
        multiple: false,
        options: [
          { value: 'good', text: 'Good', icon: 'tabler:mood-happy' },
          { value: 'neutral', text: 'Neutral', icon: 'tabler:mood-neutral' },
          { value: 'bad', text: 'Bad', icon: 'tabler:mood-sad' }
        ]
      }
    })
    .initialData(
      initialData
        ? {
            items: initialData.items,
            log_date: new Date(initialData.log_date),
            content: initialData.content,
            sentiment: initialData.sentiment
          }
        : { log_date: new Date() }
    )
    .autoFocusField('content')
    .onSubmit(async data => {
      await mutation.mutateAsync(data as any)
    })
    .build()

  return <FormModal {...formProps} />
}

export default ModifyItemLogModal
