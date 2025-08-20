import { z } from 'zod'

// Logo configuration schema
export const LogoSchema = z.object({
  image: z.string().optional(),
  imageAlt: z.string().optional(),
  width: z.number().optional(),
  height: z.number().optional(),
  url: z.string().default('/')
})

// CTA Block schema for mega menu
export const CTABlockSchema = z.object({
  id: z.string(),
  enabled: z.boolean().default(true),
  image: z.string(),
  title: z.string(),
  subtext: z.string().optional(),
  link: z.string(),
  linkTarget: z.string().optional()
})

// Menu item schema with recursive children
export const MenuItemSchema: z.ZodSchema = z.lazy(() =>
  z.object({
    id: z.string(),
    title: z.string(),
    url: z.string(),
    target: z.string().optional(),
    levels: z.number().optional(),
    children: z.array(MenuItemSchema).optional(),
    megaMenuEnabled: z.boolean().default(false),
    megaMenuCTAs: z.array(CTABlockSchema).max(3).optional()
  })
)

// Main header props schema
export const HeaderPropsSchema = z.object({
  sticky: z.boolean().default(false)
})

// Export types
export type HeaderProps = z.infer<typeof HeaderPropsSchema>
