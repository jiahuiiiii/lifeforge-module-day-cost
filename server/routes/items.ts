import z from 'zod'

import forge from '../forge'

export const list = forge
  .query()
  .description('List all items, optionally filtered by category')
  .input({
    query: z.object({
      category: z.string().optional()
    })
  })
  .callback(async ({ pb, query }) => {
    const filters = query.category
      ? [{ field: 'category' as const, operator: '=' as const, value: query.category }]
      : []

    return pb.getFullList
      .collection('items')
      .filter(filters)
      .sort(['-purchase_date'])
      .execute()
  })

export const create = forge
  .mutation()
  .description('Create a new item')
  .input({
    body: z.object({
      name: z.string(),
      brand: z.string(),
      icon: z.string(),
      price: z.number(),
      purchase_date: z.string(),
      usage_count: z.number().optional().default(0),
      category: z.string().optional(),
      location: z.string().optional(),
      warranty_end_date: z.string().optional(),
      status: z.string().optional(),
      rating: z.number().optional()
    })
  })
  .callback(async ({ pb, body }) =>
    pb.create.collection('items').data(body).execute()
  )

export const update = forge
  .mutation()
  .description('Update an item')
  .input({
    query: z.object({ id: z.string() }),
    body: z.object({
      name: z.string(),
      brand: z.string(),
      icon: z.string(),
      price: z.number(),
      purchase_date: z.string(),
      usage_count: z.number(),
      category: z.string().optional(),
      location: z.string().optional(),
      warranty_end_date: z.string().optional(),
      status: z.string().optional(),
      rating: z.number().optional()
    })
  })
  .existenceCheck('query', { id: 'items' })
  .callback(async ({ pb, body, query }) =>
    pb.update.collection('items').id(query.id).data(body).execute()
  )

export const incrementUsage = forge
  .mutation()
  .description('Increment the usage count of an item by 1')
  .input({
    query: z.object({ id: z.string() })
  })
  .existenceCheck('query', { id: 'items' })
  .callback(async ({ pb, query }) => {
    const item = await pb.getOne.collection('items').id(query.id).execute()

    return pb.update
      .collection('items')
      .id(query.id)
      .data({ usage_count: (item.usage_count ?? 0) + 1 })
      .execute()
  })

export const remove = forge
  .mutation()
  .description('Delete an item')
  .input({
    query: z.object({ id: z.string() })
  })
  .existenceCheck('query', { id: 'items' })
  .callback(async ({ pb, query }) =>
    pb.delete.collection('items').id(query.id).execute()
  )
