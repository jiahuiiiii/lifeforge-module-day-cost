import { Icon } from '@iconify/react'
import dayjs from 'dayjs'
import {
  Card,
  ConfirmationModal,
  ContextMenu,
  ContextMenuItem,
  useModalStore
} from 'lifeforge-ui'

type Category = {
  id: string
  name: string
  icon: string
}

type Location = {
  id: string
  name: string
  icon: string
}

type Item = {
  id: string
  name: string
  brand: string
  icon: string
  price: number
  purchase_date: string
  usage_count?: number
  category: string
  location?: string
  warranty_end_date?: string
  status?: string
  rating?: number
}

const STATUS_CONFIG = {
  sold: {
    label: 'Sold',
    color: 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400'
  },
  broken: {
    label: 'Broken',
    color: 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400'
  }
} as const

interface ItemCardProps {
  item: Item
  categories: Category[]
  locations?: Location[]
  currencySymbol?: string
  onEdit: () => void
  onDelete: () => void
  onIncrementUsage: () => void
}

export default function ItemCard({
  item,
  categories,
  locations = [],
  currencySymbol = '$',
  onEdit,
  onDelete,
  onIncrementUsage
}: ItemCardProps) {
  const { open } = useModalStore()

  const daysOwned = Math.max(dayjs().diff(dayjs(item.purchase_date), 'day'), 1)

  const costPerDay = item.price / daysOwned

  const costPerUse =
    (item.usage_count ?? 0) > 0 ? item.price / item.usage_count! : null

  const years = Math.floor(daysOwned / 365)

  const months = Math.floor((daysOwned % 365) / 30)

  const remainingDays = daysOwned % 30

  const daysLabel =
    years > 0
      ? `${years}y ${months}m ${remainingDays}d`
      : months > 0
        ? `${months}m ${remainingDays}d`
        : `${remainingDays}d`

  const category = categories.find(c => c.id === item.category)

  const location = locations.find(l => l.id === item.location)

  const warrantyDaysLeft = item.warranty_end_date
    ? dayjs(item.warranty_end_date).diff(dayjs(), 'day')
    : null

  const handleDelete = () => {
    open(ConfirmationModal, {
      title: 'Delete Item',
      description: `Are you sure you want to delete "${item.name}"? This action cannot be undone.`,
      confirmationButton: 'delete',
      onConfirm: async () => onDelete()
    })
  }

  return (
    <Card className="flex flex-col gap-3 p-4">
      {/* Header: Icon + Days Badge */}
      <div className="flex items-start justify-between">
        <div className="flex size-14 items-center justify-center rounded-xl">
          <Icon
            className="text-custom-500 size-8"
            icon={item.icon || 'tabler:package'}
          />
        </div>
        <div className="flex flex-col items-end gap-1">
          <span className="bg-custom-500 rounded-full px-2.5 py-0.5 text-xs font-semibold text-white">
            {daysLabel}
          </span>
          {category && (
            <span className="bg-bg-200 text-bg-500 dark:bg-bg-700 dark:text-bg-400 flex items-center gap-1 rounded-full px-2 py-0.5 text-xs">
              <Icon className="size-3" icon={category.icon || 'tabler:tag'} />
              {category.name}
            </span>
          )}
          {location && (
            <span className="bg-bg-200 text-bg-500 dark:bg-bg-700 dark:text-bg-400 flex items-center gap-1 rounded-full px-2 py-0.5 text-xs">
              <Icon className="size-3" icon={(location as any).icon || 'tabler:box'} />
              {location.name}
            </span>
          )}
          {item.status && item.status !== 'active' && (
            <span
              className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                STATUS_CONFIG[item.status as keyof typeof STATUS_CONFIG]
                  ?.color ?? 'bg-bg-200 text-bg-500'
              }`}
            >
              {STATUS_CONFIG[item.status as keyof typeof STATUS_CONFIG]
                ?.label ?? item.status}
            </span>
          )}
        </div>
      </div>

      {/* Item Name & Brand */}
      <div>
        {item.brand && <p className="tracking-wide uppercase">{item.brand}</p>}
        <h3 className="font-semibold">{item.name}</h3>
        <p className="text-bg-400 text-xs">
          Bought: {dayjs(item.purchase_date).format('YYYY-MM-DD')}
        </p>
      </div>

      {/* Rating */}
      {item.rating && (
        <div className="flex gap-0.5">
          {Array.from({ length: 5 }).map((_, i) => (
            <Icon
              key={i}
              className={`size-3.5 ${i < item.rating! ? 'text-yellow-400' : 'text-bg-300 dark:text-bg-600'}`}
              icon={i < item.rating! ? 'tabler:star-filled' : 'tabler:star'}
            />
          ))}
        </div>
      )}

      {/* Price */}
      <p className="text-custom-500 text-xl font-bold">
        {currencySymbol}
        {item.price.toFixed(2)}
      </p>

      {/* Stats */}
      <div className="border-bg-200 dark:border-bg-700 space-y-1 border-t pt-2 text-sm">
        <div className="text-bg-500 flex justify-between">
          <span>{daysOwned} days</span>
          <span className="font-medium">
            {currencySymbol}
            {costPerDay.toFixed(2)}/day
          </span>
        </div>
        {costPerUse !== null && (
          <div className="text-bg-500 flex justify-between">
            <span>{item.usage_count} uses</span>
            <span className="font-medium">
              {currencySymbol}
              {costPerUse.toFixed(2)}/use
            </span>
          </div>
        )}
        {warrantyDaysLeft !== null && (
          <div
            className={`flex justify-between text-xs ${warrantyDaysLeft <= 30 ? 'text-red-500' : 'text-bg-400'}`}
          >
            <span className="flex items-center gap-1">
              <Icon className="size-3.5" icon="tabler:shield-check" />
              Warranty
            </span>
            <span>
              {warrantyDaysLeft < 0
                ? 'Expired'
                : warrantyDaysLeft === 0
                  ? 'Expires today'
                  : `${warrantyDaysLeft}d left`}
            </span>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between">
        <button
          className="text-bg-400 hover:text-custom-500 flex items-center gap-1 text-xs transition-colors"
          onClick={onIncrementUsage}
        >
          <Icon className="size-4" icon="tabler:plus" />
          Log Use
        </button>
        <ContextMenu>
          <ContextMenuItem icon="tabler:pencil" label="Edit" onClick={onEdit} />
          <ContextMenuItem
            icon="tabler:plus"
            label="Log Use"
            onClick={onIncrementUsage}
          />
          <ContextMenuItem
            dangerous
            icon="tabler:trash"
            label="Delete"
            onClick={handleDelete}
          />
        </ContextMenu>
      </div>
    </Card>
  )
}
