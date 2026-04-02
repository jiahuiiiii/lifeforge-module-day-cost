import z from 'zod'

import forge from '../forge'

export const list = forge
  .query()
  .description('List all locations')
  .input({})
  .callback(async ({ pb }) =>
    pb.getFullList.collection('locations').sort(['name']).execute()
  )

export const create = forge
  .mutation()
  .description('Create a new location')
  .input({
    body: z.object({
      name: z.string(),
      icon: z.string(),
      parent_id: z.string().optional()
    })
  })
  .callback(async ({ pb, body }) =>
    pb.create.collection('locations').data(body).execute()
  )

export const update = forge
  .mutation()
  .description('Update a location')
  .input({
    query: z.object({ id: z.string() }),
    body: z.object({
      name: z.string(),
      icon: z.string(),
      parent_id: z.string().optional()
    })
  })
  .existenceCheck('query', { id: 'locations' })
  .callback(async ({ pb, body, query }) =>
    pb.update.collection('locations').id(query.id).data(body).execute()
  )

export const remove = forge
  .mutation()
  .description('Delete a location')
  .input({
    query: z.object({ id: z.string() })
  })
  .existenceCheck('query', { id: 'locations' })
  .callback(async ({ pb, query }) =>
    pb.delete.collection('locations').id(query.id).execute()
  )
