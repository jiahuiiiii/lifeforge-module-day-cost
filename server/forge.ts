import { createForge } from '@lifeforge/server-utils'

import schema from './schema'

const forge = createForge(schema, 'dayCost')

export default forge
