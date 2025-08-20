import { z } from 'zod'
import { HERO_SLIDESHOW_DEFAULTS } from './hero-slideshow.utils'

export const HeroSlideshowPropsSchema = z.object({
  autoplay: z.boolean().default(false),
  autoplaySpeed: z
    .number()
    .min(HERO_SLIDESHOW_DEFAULTS.minAutoplaySpeed)
    .max(HERO_SLIDESHOW_DEFAULTS.maxAutoplaySpeed)
    .default(HERO_SLIDESHOW_DEFAULTS.autoplaySpeed)
})

export type HeroSlideshowProps = z.infer<typeof HeroSlideshowPropsSchema>
