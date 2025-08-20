import { z } from 'zod'
import { CONTENT_SLIDESHOW_DEFAULTS } from './content-slideshow.utils'

export const ContentSlideshowPropsSchema = z.object({
  autoplay: z.boolean().default(false),
  autoplaySpeed: z
    .number()
    .min(CONTENT_SLIDESHOW_DEFAULTS.minAutoplaySpeed)
    .max(CONTENT_SLIDESHOW_DEFAULTS.maxAutoplaySpeed)
    .default(CONTENT_SLIDESHOW_DEFAULTS.autoplaySpeed)
})

export type ContentSlideshowProps = z.infer<typeof ContentSlideshowPropsSchema>
