import z from 'zod'

import forge from '../forge'

export const list = forge
  .query()
  .description('List all subscriptions')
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
      .collection('subscriptions')
      .filter(filters)
      .sort(['next_billing_date'])
      .execute()
  })

export const create = forge
  .mutation()
  .description('Create a new subscription')
  .input({
    body: z.object({
      name: z.string(),
      icon: z.string(),
      price: z.number(),
      billing_cycle: z.string(),
      next_billing_date: z.string(),
      category: z.string().optional()
    })
  })
  .callback(async ({ pb, body }) =>
    pb.create.collection('subscriptions').data(body).execute()
  )

export const update = forge
  .mutation()
  .description('Update a subscription')
  .input({
    query: z.object({ id: z.string() }),
    body: z.object({
      name: z.string(),
      icon: z.string(),
      price: z.number(),
      billing_cycle: z.string(),
      next_billing_date: z.string(),
      category: z.string().optional()
    })
  })
  .existenceCheck('query', { id: 'subscriptions' })
  .callback(async ({ pb, body, query }) =>
    pb.update.collection('subscriptions').id(query.id).data(body).execute()
  )

export const remove = forge
  .mutation()
  .description('Delete a subscription')
  .input({
    query: z.object({ id: z.string() })
  })
  .existenceCheck('query', { id: 'subscriptions' })
  .callback(async ({ pb, query }) =>
    pb.delete.collection('subscriptions').id(query.id).execute()
  )
