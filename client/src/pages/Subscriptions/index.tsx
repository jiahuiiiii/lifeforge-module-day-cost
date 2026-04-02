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
  FAB,
  ModuleHeader,
  WithQuery,
  useModalStore
} from 'lifeforge-ui'
import { useMemo, useState } from 'react'
import { toast } from 'react-toastify'

import ModifyCategoryModal from '@/components/ModifyCategoryModal'
import useCurrencySymbol from '@/hooks/useCurrencySymbol'
import forgeAPI from '@/utils/forgeAPI'

import ModifySubscriptionModal from '../../components/ModifySubscriptionModal'

export default function Subscriptions() {
  const { open } = useModalStore()

  const queryClient = useQueryClient()

  const [selectedCategory, setSelectedCategory] = useState<string>('all')

  const [markingPaidId, setMarkingPaidId] = useState<string | null>(null)

  const currencySymbol = useCurrencySymbol()

  const categoriesQuery = useQuery(
    forgeAPI.categories.list.queryOptions({ retry: false })
  )

  const handleAddCategory = () => {
    open(ModifyCategoryModal, { openType: 'create' })
  }

  const subsQuery = useQuery(
    selectedCategory !== 'all'
      ? forgeAPI.subscriptions.list
          .input({ category: selectedCategory })
          .queryOptions({ retry: false })
      : forgeAPI.subscriptions.list.queryOptions({ retry: false })
  )

  const stats = useMemo(() => {
    const subs = subsQuery.data ?? []

    const monthly = subs
      .filter(s => s.billing_cycle === 'monthly')
      .reduce((sum, s) => sum + s.price, 0)

    const yearly = subs
      .filter(s => s.billing_cycle === 'yearly')
      .reduce((sum, s) => sum + s.price / 12, 0)

    const totalMonthly = monthly + yearly

    return { totalMonthly, dailyAvg: totalMonthly / 30 }
  }, [subsQuery.data])

  const categories = useMemo(() => {
    const cats = categoriesQuery.data ?? []

    return [{ id: 'all', name: 'All', icon: 'tabler:stack-2' }, ...cats]
  }, [categoriesQuery.data])

  const handleMarkPaid = async (sub: NonNullable<typeof subsQuery.data>[0]) => {
    setMarkingPaidId(sub.id)

    try {
      const next = dayjs(sub.next_billing_date).add(
        1,
        sub.billing_cycle === 'yearly' ? 'year' : 'month'
      )

      await forgeAPI.subscriptions.update.input({ id: sub.id }).mutate({
        name: sub.name,
        icon: sub.icon,
        price: sub.price,
        billing_cycle: sub.billing_cycle,
        next_billing_date: next.toISOString(),
        category: sub.category
      })

      queryClient.invalidateQueries({ queryKey: ['dayCost', 'subscriptions'] })
      toast.success(`Next billing date updated to ${next.format('YYYY-MM-DD')}`)
    } catch {
      toast.error('Failed to update billing date')
    } finally {
      setMarkingPaidId(null)
    }
  }

  const handleDelete = (id: string, name: string) => {
    open(ConfirmationModal, {
      title: 'Delete Subscription',
      description: `Are you sure you want to delete "${name}"?`,
      confirmationButton: 'delete',
      onConfirm: async () => {
        try {
          await forgeAPI.subscriptions.remove.input({ id }).mutate({})
          queryClient.invalidateQueries({
            queryKey: ['dayCost', 'subscriptions']
          })
        } catch {
          toast.error('Failed to delete subscription')
        }
      }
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
              variant="secondary"
              onClick={handleAddCategory}
            >
              Add Category
            </Button>
            <Button
              className="hidden md:flex"
              icon="tabler:plus"
              namespace="apps.lifeforge$day-cost"
              onClick={() =>
                open(ModifySubscriptionModal, {
                  openType: 'create',
                  categories: categoriesQuery.data ?? []
                })
              }
            >
              Add Subscription
            </Button>
          </div>
        }
        icon="tabler:repeat"
        namespace="apps.lifeforge$day-cost"
        title="subscriptions"
        tKey="subsectionsTitleAndDesc"
      />

      {/* Stats banner */}
      <div className="bg-custom-500 mb-6 flex flex-col gap-4 rounded-xl p-6 text-white shadow-lg">
        <div className="flex items-center gap-2">
          <Icon className="size-5 opacity-80" icon="tabler:repeat" />
          <span className="text-sm font-medium opacity-80">
            Digital Services
          </span>
        </div>
        <div className="text-4xl font-bold">
          {currencySymbol}
          {stats.totalMonthly.toFixed(2)}
        </div>
        <div className="flex gap-6 text-sm">
          <span>
            Monthly Est.:{' '}
            <span className="font-semibold">
              {currencySymbol}
              {stats.totalMonthly.toFixed(2)}
            </span>
          </span>
          <span>
            Daily:{' '}
            <span className="font-semibold">
              {currencySymbol}
              {stats.dailyAvg.toFixed(2)}
            </span>
          </span>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="mb-4 flex flex-wrap gap-2">
        {categories.map(cat => (
          <button
            key={cat.id}
            className={`flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-medium transition-all ${
              selectedCategory === cat.id
                ? 'bg-custom-500 text-white'
                : 'bg-bg-200 text-bg-500 hover:bg-bg-300 dark:bg-bg-700 dark:text-bg-300 dark:hover:bg-bg-600'
            }`}
            onClick={() => setSelectedCategory(cat.id)}
          >
            <Icon className="size-4" icon={(cat as any).icon ?? 'tabler:tag'} />
            {cat.name}
          </button>
        ))}
      </div>

      <WithQuery query={subsQuery}>
        {subs =>
          subs.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 pb-8 sm:grid-cols-2 lg:grid-cols-3">
              {subs.map(sub => {
                const daysUntil = dayjs(sub.next_billing_date).diff(
                  dayjs(),
                  'day'
                )

                const isUrgent = daysUntil <= 7

                return (
                  <Card key={sub.id} className="flex flex-col gap-3 p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="flex size-12 items-center justify-center rounded-xl">
                          <Icon
                            className="text-custom-500 size-7"
                            icon={sub.icon || 'tabler:repeat'}
                          />
                        </div>
                        <div>
                          <h3 className="text-bg-800 dark:text-bg-100 font-semibold">
                            {sub.name}
                          </h3>
                          <p className="text-bg-400 text-xs capitalize">
                            {sub.billing_cycle}
                          </p>
                        </div>
                      </div>
                      <ContextMenu>
                        <ContextMenuItem
                          icon="tabler:pencil"
                          label="Edit"
                          onClick={() =>
                            open(ModifySubscriptionModal, {
                              openType: 'update',
                              initialData: sub as any,
                              categories: categoriesQuery.data ?? []
                            })
                          }
                        />
                        <ContextMenuItem
                          dangerous
                          icon="tabler:trash"
                          label="Delete"
                          onClick={() => handleDelete(sub.id, sub.name)}
                        />
                      </ContextMenu>
                    </div>

                    <div className="border-bg-200 dark:border-bg-700 space-y-1 border-t pt-3">
                      <div className="flex items-center justify-between">
                        <span className="text-bg-800 dark:text-bg-100 text-lg font-bold">
                          {currencySymbol}
                          {sub.price.toFixed(2)}
                        </span>
                        <span className="text-bg-400 text-xs">
                          {currencySymbol}
                          {(
                            sub.price /
                            (sub.billing_cycle === 'yearly' ? 365 : 30)
                          ).toFixed(2)}
                          /day
                        </span>
                      </div>
                      <div
                        className={`flex items-center gap-1 text-xs ${isUrgent ? 'text-red-500' : 'text-bg-400'}`}
                      >
                        <Icon
                          className="size-3.5"
                          icon={
                            isUrgent ? 'tabler:alert-circle' : 'tabler:calendar'
                          }
                        />
                        {daysUntil < 0
                          ? 'Overdue'
                          : daysUntil === 0
                            ? 'Due today'
                            : `${daysUntil} days until renewal`}
                      </div>
                      <p className="text-bg-400 text-xs">
                        Next:{' '}
                        {dayjs(sub.next_billing_date).format('YYYY-MM-DD')}
                      </p>
                    </div>

                    <button
                      className="border-bg-200 dark:border-bg-700 text-bg-500 hover:bg-bg-100 dark:hover:bg-bg-700/50 flex w-full items-center justify-center gap-2 rounded-lg border py-2 text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-50"
                      disabled={markingPaidId === sub.id}
                      onClick={() => handleMarkPaid(sub)}
                    >
                      <Icon
                        className="size-4"
                        icon={
                          markingPaidId === sub.id
                            ? 'tabler:loader-2'
                            : 'tabler:check'
                        }
                      />
                      {markingPaidId === sub.id
                        ? 'Updating...'
                        : 'Mark as Paid'}
                    </button>
                  </Card>
                )
              })}
            </div>
          ) : (
            <EmptyStateScreen
              icon="tabler:repeat"
              message={{
                id: 'subscriptions',
                namespace: 'apps.lifeforge$day-cost'
              }}
            />
          )
        }
      </WithQuery>

      <FAB
        onClick={() =>
          open(ModifySubscriptionModal, {
            openType: 'create',
            categories: categoriesQuery.data ?? []
          })
        }
      />
    </>
  )
}
