import { z } from 'zod'
import { PROMOBAR_DEFAULTS } from './promobar.utils'

export const PromobarPropsSchema = z.object({
  enabled: z.boolean().default(true),
  autoplaySpeed: z
    .number()
    .min(PROMOBAR_DEFAULTS.minAutoplaySpeed)
    .max(PROMOBAR_DEFAULTS.maxAutoplaySpeed)
    .default(PROMOBAR_DEFAULTS.autoplaySpeed)
})

export type PromobarProps = z.infer<typeof PromobarPropsSchema>
