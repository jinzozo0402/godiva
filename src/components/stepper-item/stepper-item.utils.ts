import { z } from 'zod'

export const StepperItemPropsSchema = z.object({
  groupId: z.string().optional(),
  step: z.number()
})
