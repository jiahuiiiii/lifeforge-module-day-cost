import { Icon } from '@iconify/react'
import { useQuery } from '@tanstack/react-query'
import dayjs from 'dayjs'
import { ModuleHeader, WithQuery } from 'lifeforge-ui'
import { useMemo, useState } from 'react'

import useCurrencySymbol from '@/hooks/useCurrencySymbol'
import forgeAPI from '@/utils/forgeAPI'

const CHART_COLORS = [
  '#f97316',
  '#3b82f6',
  '#10b981',
  '#8b5cf6',
  '#f59e0b',
  '#ef4444',
  '#06b6d4',
  '#ec4899',
  '#84cc16',
  '#6366f1'
]

function DonutChart({
  data,
  centerLabel
}: {
  data: { label: string; value: number; color: string }[]
  centerLabel?: string
}) {
  const total = data.reduce((s, d) => s + d.value, 0)

  if (total === 0) return null

  const R = 38
  const cx = 50
  const cy = 50
  const circumference = 2 * Math.PI * R

  let cumulative = 0

  const slices = data.map(d => {
    const fraction = d.value / total
    const dashLen = fraction * circumference
    const offset = cumulative * circumference

    cumulative += fraction

    return { ...d, dashLen, offset }
  })

  return (
    <div className="relative size-52 shrink-0">
      <svg className="size-full -rotate-90" viewBox="0 0 100 100">
        <circle
          cx={cx}
          cy={cy}
          className="text-bg-200 dark:text-bg-700"
          fill="none"
          r={R}
          stroke="currentColor"
          strokeWidth="16"
        />
        {slices.map((s, i) => (
          <circle
            key={i}
            cx={cx}
            cy={cy}
            fill="none"
            r={R}
            stroke={s.color}
            strokeDasharray={`${s.dashLen} ${circumference}`}
            strokeDashoffset={-s.offset}
            strokeLinecap="round"
            strokeWidth="16"
          />
        ))}
      </svg>
      {centerLabel && (
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-0.5">
          <span className="text-bg-400 text-xs">Total</span>
          <span className="text-bg-800 dark:text-bg-100 text-base font-bold">
            {centerLabel}
          </span>
        </div>
      )}
    </div>
  )
}

function CalendarView() {
  const [currentMonth, setCurrentMonth] = useState(dayjs())

  const itemsQuery = useQuery(
    forgeAPI.items.list.queryOptions({ retry: false })
  )
  const subsQuery = useQuery(
    forgeAPI.subscriptions.list.queryOptions({ retry: false })
  )

  const startOfMonth = currentMonth.startOf('month')
  const daysInMonth = currentMonth.daysInMonth()
  const startDow = startOfMonth.day()

  const cells: (number | null)[] = []

  for (let i = 0; i < startDow; i++) cells.push(null)
  for (let d = 1; d <= daysInMonth; d++) cells.push(d)
  while (cells.length % 7 !== 0) cells.push(null)

  const getEventsForDay = (day: number) => {
    const date = currentMonth.date(day).format('YYYY-MM-DD')
    const events: { type: 'purchase' | 'warranty' | 'subscription' }[] = []

    for (const item of itemsQuery.data ?? []) {
      if (
        item.purchase_date &&
        dayjs(item.purchase_date).format('YYYY-MM-DD') === date
      ) {
        events.push({ type: 'purchase' })
      }

      if (
        (item as any).warranty_end_date &&
        dayjs((item as any).warranty_end_date).format('YYYY-MM-DD') === date
      ) {
        events.push({ type: 'warranty' })
      }
    }

    for (const sub of subsQuery.data ?? []) {
      if (
        sub.next_billing_date &&
        dayjs(sub.next_billing_date).format('YYYY-MM-DD') === date
      ) {
        events.push({ type: 'subscription' })
      }
    }

    return events
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <button
          className="text-bg-400 hover:text-bg-800 dark:hover:text-bg-100 rounded-lg p-2 transition-colors"
          onClick={() => setCurrentMonth(m => m.subtract(1, 'month'))}
        >
          <Icon className="size-5" icon="tabler:chevron-left" />
        </button>
        <span className="text-bg-800 dark:text-bg-100 font-semibold">
          {currentMonth.format('MMMM YYYY')}
        </span>
        <button
          className="text-bg-400 hover:text-bg-800 dark:hover:text-bg-100 rounded-lg p-2 transition-colors"
          onClick={() => setCurrentMonth(m => m.add(1, 'month'))}
        >
          <Icon className="size-5" icon="tabler:chevron-right" />
        </button>
      </div>

      <div className="mb-1 grid grid-cols-7 gap-1 text-center">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
          <div key={d} className="text-bg-400 py-1 text-xs font-medium">
            {d}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {cells.map((day, i) => {
          if (!day) return <div key={i} />

          const events = getEventsForDay(day)

          const isToday =
            dayjs().format('YYYY-MM-DD') ===
            currentMonth.date(day).format('YYYY-MM-DD')

          return (
            <div
              key={i}
              className={`flex min-h-12 flex-col items-center rounded-lg p-1 ${
                isToday
                  ? 'bg-custom-50 dark:bg-custom-900/20'
                  : 'hover:bg-bg-100 dark:hover:bg-bg-800'
              }`}
            >
              <span
                className={`text-sm ${isToday ? 'text-custom-500 font-bold' : 'text-bg-600 dark:text-bg-300'}`}
              >
                {day}
              </span>
              <div className="mt-1 flex flex-wrap justify-center gap-0.5">
                {events.some(e => e.type === 'purchase') && (
                  <span className="bg-custom-500 size-1.5 rounded-full" />
                )}
                {events.some(e => e.type === 'warranty') && (
                  <span className="size-1.5 rounded-full bg-red-500" />
                )}
                {events.some(e => e.type === 'subscription') && (
                  <span className="size-1.5 rounded-full bg-blue-500" />
                )}
              </div>
            </div>
          )
        })}
      </div>

      <div className="mt-4 flex flex-wrap gap-4 text-xs">
        <div className="flex items-center gap-1.5">
          <span className="bg-custom-500 size-2 rounded-full" />
          <span className="text-bg-500">Purchase date</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-red-500" />
          <span className="text-bg-500">Warranty expiry</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-blue-500" />
          <span className="text-bg-500">Subscription renewal</span>
        </div>
      </div>
    </div>
  )
}

export default function Reports() {
  const [activeTab, setActiveTab] = useState<'reports' | 'calendar'>('reports')

  const currencySymbol = useCurrencySymbol()

  const statsQuery = useQuery(
    forgeAPI.analytics.getStats.queryOptions({ retry: false })
  )

  const itemsQuery = useQuery(
    forgeAPI.items.list.queryOptions({ retry: false })
  )

  const summary = useMemo(() => {
    const items = itemsQuery.data ?? []
    const totalValue = items.reduce((s, i) => s + (i.price ?? 0), 0)
    const count = items.length
    const avgPrice = count > 0 ? totalValue / count : 0

    return { totalValue, count, avgPrice }
  }, [itemsQuery.data])

  const statCards = [
    {
      label: 'Total Value',
      value: `${currencySymbol}${summary.totalValue.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`,
      icon: 'tabler:currency-dollar',
      color: '#f97316'
    },
    {
      label: 'Total Items',
      value: summary.count,
      icon: 'tabler:package',
      color: '#3b82f6'
    },
    {
      label: 'Avg Price',
      value: `${currencySymbol}${summary.avgPrice.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`,
      icon: 'tabler:trending-up',
      color: '#10b981'
    }
  ]

  return (
    <>
      <ModuleHeader
        actionButton={
          <div className="flex gap-1 rounded-xl p-1">
            <button
              className={`rounded-lg px-4 py-1.5 text-sm font-medium transition-all ${
                activeTab === 'reports'
                  ? 'bg-custom-500 text-white'
                  : 'bg-bg-200 text-bg-500 dark:bg-bg-700 dark:text-bg-300'
              }`}
              onClick={() => setActiveTab('reports')}
            >
              Reports
            </button>
            <button
              className={`rounded-lg px-4 py-1.5 text-sm font-medium transition-all ${
                activeTab === 'calendar'
                  ? 'bg-custom-500 text-white'
                  : 'bg-bg-200 text-bg-500 dark:bg-bg-700 dark:text-bg-300'
              }`}
              onClick={() => setActiveTab('calendar')}
            >
              Calendar
            </button>
          </div>
        }
        icon="tabler:chart-pie"
        namespace="apps.lifeforge$day-cost"
        title="reports"
        tKey="subsectionsTitleAndDesc"
      />

      {activeTab === 'reports' ? (
        <div className="space-y-6 pb-8">
          {/* Summary stat cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {statCards.map(s => (
              <div
                key={s.label}
                className="bg-bg-50 dark:bg-bg-800/60 flex items-center gap-4 rounded-2xl p-5"
              >
                <div
                  className="flex size-12 shrink-0 items-center justify-center rounded-xl"
                  style={{ backgroundColor: s.color + '20' }}
                >
                  <Icon
                    className="size-6"
                    icon={s.icon}
                    style={{ color: s.color }}
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-bg-400 mb-0.5 text-xs">{s.label}</p>
                  <p className="text-bg-800 dark:text-bg-100 truncate text-2xl font-bold">
                    {s.value}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <WithQuery query={statsQuery}>
            {stats => {
              const total = stats.reduce((s, d) => s + d.total_value, 0)
              const chartData = stats.map((d, i) => ({
                label: d.category_name,
                value: d.total_value,
                color: CHART_COLORS[i % CHART_COLORS.length]
              }))

              return (
                <div className="space-y-4">
                  {/* Chart + legend */}
                  <div className="bg-bg-50 dark:bg-bg-800/60 rounded-2xl p-6">
                    <p className="text-bg-500 dark:text-bg-300 mb-5 text-sm font-semibold tracking-wider uppercase">
                      Asset Distribution
                    </p>
                    <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-start">
                      <DonutChart
                        centerLabel={`${currencySymbol}${total.toLocaleString(undefined, { maximumFractionDigits: 0 })}`}
                        data={chartData}
                      />
                      <div className="w-full flex-1 space-y-2">
                        {stats.map((d, i) => {
                          const pct =
                            total > 0 ? (d.total_value / total) * 100 : 0

                          return (
                            <div
                              key={d.category_id}
                              className="flex items-center gap-3"
                            >
                              <span
                                className="size-2.5 shrink-0 rounded-full"
                                style={{
                                  backgroundColor:
                                    CHART_COLORS[i % CHART_COLORS.length]
                                }}
                              />
                              <span className="text-bg-700 dark:text-bg-200 min-w-0 flex-1 truncate text-sm">
                                {d.category_name}
                              </span>
                              <span className="text-bg-400 shrink-0 text-xs">
                                {pct.toFixed(1)}%
                              </span>
                              <span className="text-bg-800 dark:text-bg-100 w-20 shrink-0 text-right text-sm font-semibold">
                                {currencySymbol}
                                {d.total_value.toLocaleString(undefined, {
                                  maximumFractionDigits: 0
                                })}
                              </span>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Category breakdown */}
                  <div className="space-y-3">
                    <p className="text-bg-500 dark:text-bg-300 text-sm font-semibold tracking-wider uppercase">
                      Category Breakdown
                    </p>
                    {stats.map((d, i) => {
                      const pct = total > 0 ? (d.total_value / total) * 100 : 0
                      const color = CHART_COLORS[i % CHART_COLORS.length]

                      return (
                        <div
                          key={d.category_id}
                          className="bg-bg-50 dark:bg-bg-800/60 space-y-3 rounded-2xl p-4"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div
                                className="flex size-8 items-center justify-center rounded-lg"
                                style={{ backgroundColor: color + '20' }}
                              >
                                <Icon
                                  className="size-4"
                                  icon={d.category_icon}
                                  style={{ color }}
                                />
                              </div>
                              <div>
                                <span className="text-bg-800 dark:text-bg-100 text-sm font-medium">
                                  {d.category_name}
                                </span>
                                <span className="text-bg-400 ml-2 text-xs">
                                  {d.item_count}{' '}
                                  {d.item_count === 1 ? 'item' : 'items'}
                                </span>
                              </div>
                            </div>
                            <div className="flex items-center gap-3">
                              <span
                                className="rounded-full px-2 py-0.5 text-xs font-semibold"
                                style={{
                                  backgroundColor: color + '20',
                                  color
                                }}
                              >
                                {pct.toFixed(1)}%
                              </span>
                              <span className="text-bg-800 dark:text-bg-100 text-sm font-bold">
                                {currencySymbol}
                                {d.total_value.toLocaleString(undefined, {
                                  maximumFractionDigits: 0
                                })}
                              </span>
                            </div>
                          </div>
                          <div className="bg-bg-200 dark:bg-bg-700 h-1.5 overflow-hidden rounded-full">
                            <div
                              className="h-full rounded-full transition-all duration-500"
                              style={{
                                width: `${pct}%`,
                                backgroundColor: color
                              }}
                            />
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )
            }}
          </WithQuery>
        </div>
      ) : (
        <CalendarView />
      )}
    </>
  )
}
