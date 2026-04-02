import { Icon } from '@iconify/react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import dayjs from 'dayjs'
import {
  Button,
  Card,
  ConfirmationModal,
  ContextMenu,
  ContextMenuItem,
  EmptyStateScreen,
  ModuleHeader,
  WithQuery,
  useModalStore
} from 'lifeforge-ui'
import { useMemo } from 'react'
import ReactMarkdown from 'react-markdown'
import { toast } from 'react-toastify'
import remarkGfm from 'remark-gfm'

import forgeAPI from '@/utils/forgeAPI'

import ModifyItemLogModal from '../../components/ModifyItemLogModal'

const SENTIMENT_CONFIG = {
  good: { icon: 'tabler:mood-happy', color: 'text-green-500' },
  bad: { icon: 'tabler:mood-sad', color: 'text-red-500' },
  neutral: { icon: 'tabler:mood-neutral', color: 'text-yellow-500' }
} as const

type CombinedItem = {
  id: string
  name: string
  icon: string
  brand?: string
  source: 'owned' | 'wishlist'
}

export default function Journal() {
  const { open } = useModalStore()

  const queryClient = useQueryClient()

  const logsQuery = useQuery(
    forgeAPI.itemLogs.list.queryOptions({ retry: false })
  )

  const itemsQuery = useQuery(
    forgeAPI.items.list.queryOptions({ retry: false })
  )

  const wishlistQuery = useQuery(
    forgeAPI.wishlist.list.queryOptions({ retry: false })
  )

  const itemMap = useMemo(() => {
    const map = new Map<string, CombinedItem>()

    for (const item of itemsQuery.data ?? []) {
      map.set(item.id, {
        id: item.id,
        name: item.name,
        icon: item.icon,
        brand: item.brand,
        source: 'owned'
      })
    }

    for (const item of wishlistQuery.data ?? []) {
      map.set(`wishlist:${item.id}`, {
        id: `wishlist:${item.id}`,
        name: item.name,
        icon: item.icon,
        source: 'wishlist'
      })
    }

    return map
  }, [itemsQuery.data, wishlistQuery.data])

  // Group logs by date, then by year
  const groupedByYear = useMemo(() => {
    const logs = logsQuery.data ?? []

    const dateGroups = new Map<string, typeof logs>()

    for (const log of logs) {
      const date = dayjs(log.log_date).format('YYYY-MM-DD')

      if (!dateGroups.has(date)) dateGroups.set(date, [])
      dateGroups.get(date)!.push(log)
    }

    const sortedDates = Array.from(dateGroups.entries()).sort(([a], [b]) =>
      b.localeCompare(a)
    )

    const yearGroups = new Map<string, typeof sortedDates>()

    for (const entry of sortedDates) {
      const year = entry[0].slice(0, 4)

      if (!yearGroups.has(year)) yearGroups.set(year, [])
      yearGroups.get(year)!.push(entry)
    }

    return Array.from(yearGroups.entries()).sort(([a], [b]) =>
      b.localeCompare(a)
    )
  }, [logsQuery.data])

  const handleDelete = (id: string) => {
    open(ConfirmationModal, {
      title: 'Delete Log',
      description: 'Are you sure you want to delete this journal entry?',
      confirmationButton: 'delete',
      onConfirm: async () => {
        try {
          await forgeAPI.itemLogs.remove.input({ id }).mutate({})
          queryClient.invalidateQueries({ queryKey: ['dayCost', 'itemLogs'] })
        } catch {
          toast.error('Failed to delete log')
        }
      }
    })
  }

  const openModal = (
    openType: 'create' | 'update',
    initialData?: Parameters<
      typeof ModifyItemLogModal
    >[0]['data']['initialData']
  ) => {
    open(ModifyItemLogModal, {
      openType,
      initialData,
      items: itemsQuery.data ?? [],
      wishlistItems: wishlistQuery.data ?? []
    })
  }

  return (
    <>
      <ModuleHeader
        actionButton={
          <div className="flex gap-2">
            <Button
              className="hidden md:flex"
              icon="tabler:tag"
              namespace="apps.lifeforge$day-cost"
              variant="primary"
              onClick={() => openModal('create')}
            >
              Add Journal Entry
            </Button>
          </div>
        }
        icon="tabler:notebook"
        namespace="apps.lifeforge$day-cost"
        title="journal"
        tKey="subsectionsTitleAndDesc"
      />

      <WithQuery query={logsQuery}>
        {() =>
          groupedByYear.length > 0 ? (
            <div className="space-y-8 pb-8">
              {groupedByYear.map(([year, dateLogs]) => (
                <div key={year}>
                  {/* Year header */}
                  <div className="mb-4 flex items-center gap-3">
                    <span className="text-bg-400 text-xs font-semibold tracking-widest uppercase">
                      {year}
                    </span>
                    <div className="border-bg-200 dark:border-bg-700 flex-1 border-t" />
                  </div>

                  <div className="space-y-6">
                    {dateLogs.map(([date, logs]) => (
                      <div key={date}>
                        {/* Date header */}
                        <div className="mb-3 flex items-center gap-3">
                          <div className="bg-custom-500 text-bg-100 flex size-10 flex-col items-center justify-center rounded-lg text-center leading-tight">
                            <span className="text-xs font-semibold">
                              {dayjs(date).format('MMM')}
                            </span>
                            <span className="text-sm font-bold">
                              {dayjs(date).format('D')}
                            </span>
                          </div>
                          <div>
                            <p className="text-bg-800 dark:text-bg-100 font-semibold">
                              {dayjs(date).format('dddd')}
                            </p>
                          </div>
                        </div>

                        {/* Logs for this date */}
                        <div className="ml-5 space-y-3 border-l-2 border-dashed border-orange-200 pl-6 dark:border-orange-900/40">
                          {logs.map(logRaw => {
                            const log = logRaw as typeof logRaw & {
                              items: string[]
                              sentiment?: string
                            }

                            const logItems = (log.items ?? [])
                              .map(id => itemMap.get(id))
                              .filter(Boolean) as CombinedItem[]

                            const sentiment = log.sentiment as
                              | keyof typeof SENTIMENT_CONFIG
                              | undefined

                            const sentimentCfg = sentiment
                              ? SENTIMENT_CONFIG[sentiment]
                              : null

                            return (
                              <Card key={log.id} className="flex flex-col">
                                {/* Header row: items + sentiment + menu */}
                                <div className="flex items-start">
                                  {logItems.length > 0 && (
                                    <div className="flex min-w-0 flex-1 flex-wrap gap-2">
                                      {logItems.map(item => (
                                        <div
                                          key={item.id}
                                          className="bg-bg-100 dark:bg-bg-700/60 flex items-center gap-1.5 rounded-md px-2 py-1"
                                        >
                                          <Icon
                                            className="text-custom-500 size-3.5 shrink-0"
                                            icon={item.icon || 'tabler:package'}
                                          />
                                          <span className="text-bg-700 dark:text-bg-200 text-sm font-medium">
                                            {item.brand
                                              ? `${item.brand} ${item.name}`
                                              : item.name}
                                          </span>
                                          {item.source === 'wishlist' && (
                                            <Icon
                                              className="text-bg-400 size-3 shrink-0"
                                              icon="tabler:heart"
                                            />
                                          )}
                                        </div>
                                      ))}
                                    </div>
                                  )}
                                  <div className="ml-auto flex shrink-0 items-center gap-1">
                                    {sentimentCfg && (
                                      <Icon
                                        className={`size-4 ${sentimentCfg.color}`}
                                        icon={sentimentCfg.icon}
                                      />
                                    )}
                                    <ContextMenu>
                                      <ContextMenuItem
                                        icon="tabler:pencil"
                                        label="Edit"
                                        onClick={() => openModal('update', log)}
                                      />
                                      <ContextMenuItem
                                        dangerous
                                        icon="tabler:trash"
                                        label="Delete"
                                        onClick={() => handleDelete(log.id)}
                                      />
                                    </ContextMenu>
                                  </div>
                                </div>

                                {/* Content */}
                                <div className="prose text-bg-600 dark:text-bg-300 text-sm leading-relaxed">
                                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                    {log.content}
                                  </ReactMarkdown>
                                </div>
                              </Card>
                            )
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyStateScreen
              icon="tabler:notebook"
              message={{
                id: 'logs',
                namespace: 'apps.lifeforge$day-cost'
              }}
            />
          )
        }
      </WithQuery>
    </>
  )
}
