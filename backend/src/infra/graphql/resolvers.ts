import { login, register } from '../../app/functions/auth'
import {
  createCategory,
  deleteCategory,
  listCategories,
  updateCategory,
} from '../../app/functions/categories'
import {
  createTransaction,
  deleteTransaction,
  listTransactions,
  updateTransaction,
} from '../../app/functions/transactions'
import { getUser, updateProfile } from '../../app/functions/users'
import { requireUser } from '../auth/context'
import type { Context } from '../auth/context'

export const resolvers = {
  Query: {
    me: (_: unknown, __: unknown, context: Context) =>
      getUser(requireUser(context)),

    categories: (_: unknown, __: unknown, context: Context) =>
      listCategories(requireUser(context)),

    transactions: (_: unknown, __: unknown, context: Context) =>
      listTransactions(requireUser(context)),
  },
  Transaction: {
    date: (transaction: { date: Date }) =>
      transaction.date.toISOString().slice(0, 10),
  },
  Mutation: {
    register: (
      _: unknown,
      args: { name: string; email: string; password: string },
    ) => register(args),

    login: (_: unknown, args: { email: string; password: string }) =>
      login(args.email, args.password),

    updateProfile: (_: unknown, args: { name: string }, context: Context) =>
      updateProfile(requireUser(context), args.name),

    createCategory: (_: unknown, args: { input: unknown }, context: Context) =>
      createCategory(requireUser(context), args.input),

    updateCategory: (
      _: unknown,
      args: { id: string; input: unknown },
      context: Context,
    ) => updateCategory(requireUser(context), args.id, args.input),

    deleteCategory: (_: unknown, args: { id: string }, context: Context) =>
      deleteCategory(requireUser(context), args.id),

    createTransaction: (
      _: unknown,
      args: { input: unknown },
      context: Context,
    ) => createTransaction(requireUser(context), args.input),

    updateTransaction: (
      _: unknown,
      args: { id: string; input: unknown },
      context: Context,
    ) => updateTransaction(requireUser(context), args.id, args.input),

    deleteTransaction: (_: unknown, args: { id: string }, context: Context) =>
      deleteTransaction(requireUser(context), args.id),
  },
}
