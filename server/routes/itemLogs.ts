import z from 'zod'

import forge from '../forge'

export const list = forge
  .query()
  .description('List item logs')
  .input({})
  .callback(async ({ pb }) => {
    const logs = await pb.getFullList
      .collection('item_logs')
      .sort(['-log_date'])
      .execute()

    // Normalize old single `item` field to new `items` array
    return logs.map((log: any) => ({
      ...log,
      items: Array.isArray(log.items)
        ? log.items
        : log.item
          ? [log.item]
          : []
    }))
  })

export const create = forge
  .mutation()
  .description('Create a new item log entry')
  .input({
    body: z.object({
      items: z.array(z.string()),
      log_date: z.string(),
      content: z.string(),
      sentiment: z.string().optional()
    })
  })
  .callback(async ({ pb, body }) =>
    pb.create.collection('item_logs').data(body).execute()
  )

export const update = forge
  .mutation()
  .description('Update an item log entry')
  .input({
    query: z.object({ id: z.string() }),
    body: z.object({
      items: z.array(z.string()),
      log_date: z.string(),
      content: z.string(),
      sentiment: z.string().optional()
    })
  })
  .existenceCheck('query', { id: 'item_logs' })
  .callback(async ({ pb, body, query }) =>
    pb.update.collection('item_logs').id(query.id).data(body).execute()
  )

export const remove = forge
  .mutation()
  .description('Delete an item log entry')
  .input({
    query: z.object({ id: z.string() })
  })
  .existenceCheck('query', { id: 'item_logs' })
  .callback(async ({ pb, query }) =>
    pb.delete.collection('item_logs').id(query.id).execute()
  )
