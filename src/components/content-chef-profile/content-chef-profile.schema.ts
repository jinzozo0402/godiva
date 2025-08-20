import { z } from 'zod'
import { CONTTENT_CHEF_PROFILLE_DEFAULTS } from './content-chef-profile.utils'

export const ContentChefProfilePropsSchema = z.object({
  speed: z
    .number()
    .min(CONTTENT_CHEF_PROFILLE_DEFAULTS.minSpeed)
    .max(CONTTENT_CHEF_PROFILLE_DEFAULTS.maxSpeed)
    .default(CONTTENT_CHEF_PROFILLE_DEFAULTS.speed)
})

export type ContentChefProfileProps = z.infer<typeof ContentChefProfilePropsSchema>
