import { useMutation, useQueryClient } from '@tanstack/react-query'
import { FormModal, defineForm } from 'lifeforge-ui'
import type { InferInput } from 'shared'

import forgeAPI from '@/utils/forgeAPI'

type Category = {
  id: string
  name: string
  icon: string
}

function ModifyCategoryModal({
  onClose,
  data: { openType, initialData }
}: {
  onClose: () => void
  data: {
    openType: 'create' | 'update'
    initialData?: Category
  }
}) {
  const queryClient = useQueryClient()

  const mutation = useMutation(
    (openType === 'create'
      ? forgeAPI.categories.create
      : forgeAPI.categories.update.input({ id: initialData?.id ?? '' })
    ).mutationOptions({
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: ['dayCost', 'categories']
        })
      }
    })
  )

  const { formProps } = defineForm<
    InferInput<typeof forgeAPI.categories.create>['body']
  >({
    icon: openType === 'create' ? 'tabler:plus' : 'tabler:pencil',
    title: openType === 'create' ? 'Add Category' : 'Edit Category',
    onClose,
    submitButton: openType
  })
    .typesMap({
      name: 'text',
      icon: 'icon'
    })
    .setupFields({
      name: {
        icon: 'tabler:tag',
        label: 'Category Name',
        placeholder: 'e.g. Clothing',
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

export default ModifyCategoryModal
