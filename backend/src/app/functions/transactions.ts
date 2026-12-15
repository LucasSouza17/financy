import { GraphQLError } from 'graphql'
import { z } from 'zod'
import { prisma } from '../../infra/db/client'
import { getOwnedCategory } from './categories'

const transactionSchema = z.object({
  description: z.string().trim().min(1).max(100),
  amount: z.number().int().positive().max(1000000000),
  type: z.enum(['INCOME', 'EXPENSE']),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .refine((value) => {
      const date = new Date(`${value}T12:00:00.000Z`)
      return (
        !Number.isNaN(date.getTime()) &&
        date.toISOString().slice(0, 10) === value
      )
    }, 'Data inválida'),
  categoryId: z.string().min(1),
})

export function listTransactions(userId: string) {
  return prisma.transaction.findMany({
    where: { userId },
    include: { category: true },
    orderBy: { date: 'desc' },
  })
}

async function getOwnedTransaction(id: string, userId: string) {
  const transaction = await prisma.transaction.findFirst({
    where: { id, userId },
  })
  if (!transaction) throw new GraphQLError('Transação não encontrada.')
  return transaction
}

export async function createTransaction(userId: string, input: unknown) {
  const data = transactionSchema.parse(input)
  await getOwnedCategory(data.categoryId, userId)
  return prisma.transaction.create({
    data: { ...data, date: new Date(`${data.date}T12:00:00.000Z`), userId },
    include: { category: true },
  })
}

export async function updateTransaction(
  userId: string,
  id: string,
  input: unknown,
) {
  await getOwnedTransaction(id, userId)
  const data = transactionSchema.parse(input)
  await getOwnedCategory(data.categoryId, userId)
  return prisma.transaction.update({
    where: { id },
    data: { ...data, date: new Date(`${data.date}T12:00:00.000Z`) },
    include: { category: true },
  })
}

export async function deleteTransaction(userId: string, id: string) {
  await getOwnedTransaction(id, userId)
  await prisma.transaction.delete({ where: { id } })
  return true
}
