import bcrypt from 'bcryptjs'
import { GraphQLError } from 'graphql'
import { z } from 'zod'
import { prisma } from '../../infra/db/client'
import { createToken } from '../../infra/auth/context'

const registerSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(255),
  password: z.string().min(6).max(72),
})

export async function register(input: unknown) {
  const data = registerSchema.parse(input)
  const email = data.email.toLowerCase()
  const existingUser = await prisma.user.findUnique({ where: { email } })

  if (existingUser) throw new GraphQLError('Este e-mail já está cadastrado.')

  const user = await prisma.user.create({
    data: {
      name: data.name,
      email,
      passwordHash: await bcrypt.hash(data.password, 10),
    },
  })

  return { user, token: createToken(user.id) }
}

export async function login(email: string, password: string) {
  const user = await prisma.user.findUnique({
    where: { email: email.trim().toLowerCase() },
  })

  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw new GraphQLError('E-mail ou senha inválidos.')
  }

  return { user, token: createToken(user.id) }
}
