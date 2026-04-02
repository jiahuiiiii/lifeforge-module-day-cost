import z from 'zod'

import forge from '../forge'

export const get = forge
  .query()
  .description('Get the current currency setting')
  .input({})
  .callback(async ({ pb }) => {
    const items = await pb.getFullList.collection('currency').execute()
    return items[0] ?? null
  })

export const set = forge
  .mutation()
  .description('Set the currency')
  .input({
    body: z.object({
      code: z.string(),
      symbol: z.string()
    })
  })
  .callback(async ({ pb, body }) => {
    const items = await pb.getFullList.collection('currency').execute()

    if (items.length > 0) {
      return pb.update
        .collection('currency')
        .id(items[0].id)
        .data(body)
        .execute()
    }

    return pb.create.collection('currency').data(body).execute()
  })
