import { z } from 'zod'
import { CONTENT_CHEF_PROFILE_DEFAULTS } from './content-chef-profile.utils'

export const ContentChefProfilePropsSchema = z.object({
  speed: z
    .number()
    .min(CONTENT_CHEF_PROFILE_DEFAULTS.minSpeed)
    .max(CONTENT_CHEF_PROFILE_DEFAULTS.maxSpeed)
    .default(CONTENT_CHEF_PROFILE_DEFAULTS.speed)
})

export type ContentChefProfileProps = z.infer<typeof ContentChefProfilePropsSchema>
