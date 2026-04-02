import forge from '../forge'

export const getStats = forge
  .query()
  .description('Get aggregated asset stats grouped by category')
  .input({})
  .callback(async ({ pb }) => {
    const [items, categories] = await Promise.all([
      pb.getFullList.collection('items').execute(),
      pb.getFullList.collection('categories').execute()
    ])

    const catMap = new Map(categories.map((c: any) => [c.id, c]))

    const totals = new Map<
      string,
      { total_value: number; item_count: number }
    >()

    for (const item of items as any[]) {
      const key = (item.category as string) || '__none__'
      const current = totals.get(key) ?? { total_value: 0, item_count: 0 }
      totals.set(key, {
        total_value: current.total_value + ((item.price as number) ?? 0),
        item_count: current.item_count + 1
      })
    }

    const result: {
      category_id: string
      category_name: string
      category_icon: string
      total_value: number
      item_count: number
    }[] = []

    for (const [catId, stats] of totals.entries()) {
      const cat = catMap.get(catId) as any
      result.push({
        category_id: catId === '__none__' ? '' : catId,
        category_name: cat?.name ?? 'Uncategorized',
        category_icon: cat?.icon ?? 'tabler:tag',
        ...stats
      })
    }

    return result.sort((a, b) => b.total_value - a.total_value)
  })
