import { useMutation, useQueryClient } from '@tanstack/react-query'
import { FormModal, defineForm } from 'lifeforge-ui'
import type { InferInput } from 'shared'

import forgeAPI from '@/utils/forgeAPI'

type Location = {
  id: string
  name: string
  icon: string
  parent_id?: string
}

function ModifyLocationModal({
  onClose,
  data: { openType, initialData }
}: {
  onClose: () => void
  data: {
    openType: 'create' | 'update'
    initialData?: Location
  }
}) {
  const queryClient = useQueryClient()

  const mutation = useMutation(
    (openType === 'create'
      ? forgeAPI.locations.create
      : forgeAPI.locations.update.input({ id: initialData?.id ?? '' })
    ).mutationOptions({
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['dayCost', 'locations'] })
      }
    })
  )

  const { formProps } = defineForm<
    Omit<InferInput<typeof forgeAPI.locations.create>['body'], 'parent_id'>
  >({
    icon: openType === 'create' ? 'tabler:plus' : 'tabler:pencil',
    title: openType === 'create' ? 'Add Box' : 'Edit Box',
    onClose,
    submitButton: openType
  })
    .typesMap({
      name: 'text',
      icon: 'icon'
    })
    .setupFields({
      name: {
        icon: 'tabler:box',
        label: 'Box Name',
        placeholder: 'e.g. Bedroom Wardrobe',
        required: true
      },
      icon: {
        label: 'Icon'
      }
    })
    .initialData(
      initialData
        ? { name: initialData.name, icon: initialData.icon }
        : undefined
    )
    .autoFocusField('name')
    .onSubmit(async data => {
      await mutation.mutateAsync(data)
    })
    .build()

  return <FormModal {...formProps} />
}

export default ModifyLocationModal
