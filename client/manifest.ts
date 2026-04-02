import { lazy } from 'react'
import type { ModuleConfig } from 'shared'

export default {
  routes: {
    '/': lazy(() => import('@/pages/Dashboard')),
    '/boxes': lazy(() => import('@/pages/Boxes')),
    '/reports': lazy(() => import('@/pages/Reports')),
    '/journal': lazy(() => import('@/pages/Journal')),
    '/subscriptions': lazy(() => import('@/pages/Subscriptions')),
    '/wishlist': lazy(() => import('@/pages/Wishlist'))
  },
  subsection: [
    { label: 'Dashboard', icon: 'tabler:home', path: '' },
    { label: 'Boxes', icon: 'tabler:box', path: 'boxes' },
    { label: 'Reports', icon: 'tabler:chart-donut', path: 'reports' },
    { label: 'Journal', icon: 'tabler:notebook', path: 'journal' },
    { label: 'Subscriptions', icon: 'tabler:repeat', path: 'subscriptions' },
    { label: 'Wishlist', icon: 'tabler:heart', path: 'wishlist' }
  ]
} satisfies ModuleConfig
