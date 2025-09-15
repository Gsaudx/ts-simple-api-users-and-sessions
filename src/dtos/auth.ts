import { z } from 'zod'

export const signupSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(100)
})

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(100)
})

export const refreshSchema = z.object({
  refreshToken: z.string().min(10)
})

export const userResponseSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  createdAt: z.date(),
  updatedAt: z.date()
})

export type SignupDTO = z.infer<typeof signupSchema>
export type LoginDTO = z.infer<typeof loginSchema>
export type RefreshDTO = z.infer<typeof refreshSchema>
