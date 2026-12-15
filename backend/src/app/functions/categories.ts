import { GraphQLError } from 'graphql'
import { z } from 'zod'
import { prisma } from '../../infra/db/client'

const categorySchema = z.object({
  name: z.string().trim().min(1).max(60),
  description: z.string().trim().max(160),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  icon: z.string().min(1).max(30),
})

export function listCategories(userId: string) {
  return prisma.category.findMany({
    where: { userId },
    orderBy: { name: 'asc' },
  })
}

export async function getOwnedCategory(id: string, userId: string) {
  const category = await prisma.category.findFirst({ where: { id, userId } })
  if (!category) throw new GraphQLError('Categoria não encontrada.')
  return category
}

export function createCategory(userId: string, input: unknown) {
  return prisma.category.create({
    data: { ...categorySchema.parse(input), userId },
  })
}

export async function updateCategory(
  userId: string,
  id: string,
  input: unknown,
) {
  await getOwnedCategory(id, userId)
  return prisma.category.update({
    where: { id },
    data: categorySchema.parse(input),
  })
}

export async function deleteCategory(userId: string, id: string) {
  await getOwnedCategory(id, userId)
  const count = await prisma.transaction.count({
    where: { categoryId: id, userId },
  })

  if (count)
    throw new GraphQLError(
      'Exclua ou altere as transações desta categoria antes de removê-la.',
    )

  await prisma.category.delete({ where: { id } })
  return true
}
