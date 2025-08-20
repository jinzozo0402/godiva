import { z } from 'zod'
import { TESTIMONIAL_SCROLL_DEFAULTS } from './testimonial-scroll.utils'

export const TestimonialScrollPropsSchema = z.object({
  speed: z
    .number()
    .min(TESTIMONIAL_SCROLL_DEFAULTS.minSpeed)
    .max(TESTIMONIAL_SCROLL_DEFAULTS.maxSpeed)
    .default(TESTIMONIAL_SCROLL_DEFAULTS.speed)
})

export type TestimonialScrollProps = z.infer<typeof TestimonialScrollPropsSchema>
