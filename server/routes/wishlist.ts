import z from 'zod'

import forge from '../forge'

export const list = forge
  .query()
  .description('List all wishlist items, optionally filtered by status')
  .input({
    query: z.object({
      status: z.string().optional()
    })
  })
  .callback(async ({ pb, query }) => {
    const filters = query.status
      ? [{ field: 'status' as const, operator: '=' as const, value: query.status }]
      : []

    return pb.getFullList
      .collection('wishlist_items')
      .filter(filters)
      .sort(['estimated_date'])
      .execute()
  })

export const create = forge
  .mutation()
  .description('Create a new wishlist item')
  .input({
    body: z.object({
      name: z.string(),
      icon: z.string(),
      price: z.number(),
      estimated_date: z.string().optional(),
      status: z.string().default('to_buy'),
      category: z.string().optional()
    })
  })
  .callback(async ({ pb, body }) =>
    pb.create.collection('wishlist_items').data(body).execute()
  )

export const update = forge
  .mutation()
  .description('Update a wishlist item')
  .input({
    query: z.object({ id: z.string() }),
    body: z.object({
      name: z.string(),
      icon: z.string(),
      price: z.number(),
      estimated_date: z.string().optional(),
      status: z.string(),
      category: z.string().optional()
    })
  })
  .existenceCheck('query', { id: 'wishlist_items' })
  .callback(async ({ pb, body, query }) =>
    pb.update.collection('wishlist_items').id(query.id).data(body).execute()
  )

export const remove = forge
  .mutation()
  .description('Delete a wishlist item')
  .input({
    query: z.object({ id: z.string() })
  })
  .existenceCheck('query', { id: 'wishlist_items' })
  .callback(async ({ pb, query }) =>
    pb.delete.collection('wishlist_items').id(query.id).execute()
  )
