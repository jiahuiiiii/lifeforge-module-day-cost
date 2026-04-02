import { forgeRouter } from '@lifeforge/server-utils'

import * as analyticsRoutes from './routes/analytics'
import * as categoriesRoutes from './routes/categories'
import * as currencyRoutes from './routes/currency'
import * as itemLogsRoutes from './routes/itemLogs'
import * as itemsRoutes from './routes/items'
import * as locationsRoutes from './routes/locations'
import * as subscriptionsRoutes from './routes/subscriptions'
import * as wishlistRoutes from './routes/wishlist'

const routes = forgeRouter({
  categories: categoriesRoutes,
  currency: currencyRoutes,
  items: itemsRoutes,
  locations: locationsRoutes,
  itemLogs: itemLogsRoutes,
  subscriptions: subscriptionsRoutes,
  wishlist: wishlistRoutes,
  analytics: analyticsRoutes
})

export type routesType = typeof routes

export default routes
