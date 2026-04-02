import z from 'zod'

import forge from '../forge'

export const list = forge
  .query()
  .description('List all categories')
  .input({})
  .callback(async ({ pb }) =>
    pb.getFullList.collection('categories').sort(['name']).execute()
  )

export const create = forge
  .mutation()
  .description('Create a new category')
  .input({
    body: z.object({
      name: z.string(),
      icon: z.string()
    })
  })
  .callback(async ({ pb, body }) =>
    pb.create.collection('categories').data(body).execute()
  )

export const update = forge
  .mutation()
  .description('Update a category')
  .input({
    query: z.object({ id: z.string() }),
    body: z.object({
      name: z.string(),
      icon: z.string()
    })
  })
  .existenceCheck('query', { id: 'categories' })
  .callback(async ({ pb, body, query }) =>
    pb.update.collection('categories').id(query.id).data(body).execute()
  )

export const remove = forge
  .mutation()
  .description('Delete a category')
  .input({
    query: z.object({ id: z.string() })
  })
  .existenceCheck('query', { id: 'categories' })
  .callback(async ({ pb, query }) =>
    pb.delete.collection('categories').id(query.id).execute()
  )
