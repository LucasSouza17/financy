import { z } from 'zod'
import { prisma } from '../../infra/db/client'

export function getUser(userId: string) {
  return prisma.user.findUniqueOrThrow({ where: { id: userId } })
}

export function updateProfile(userId: string, name: string) {
  const validName = z.string().trim().min(2).max(100).parse(name)
  return prisma.user.update({
    where: { id: userId },
    data: { name: validName },
  })
}
