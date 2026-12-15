import { GraphQLError } from 'graphql'
import jwt from 'jsonwebtoken'
import { env } from '../../env'

export interface Context {
  userId: string | null
}

export function createContext(authorization?: string): Context {
  const token = authorization?.replace(/^Bearer\s+/i, '')
  if (!token) return { userId: null }

  try {
    const payload = jwt.verify(token, env.JWT_SECRET)
    return {
      userId:
        typeof payload === 'object' && typeof payload.sub === 'string'
          ? payload.sub
          : null,
    }
  } catch {
    return { userId: null }
  }
}

export function requireUser(context: Context) {
  if (!context.userId) {
    throw new GraphQLError('Faça login para continuar.', {
      extensions: { code: 'UNAUTHENTICATED' },
    })
  }

  return context.userId
}

export function createToken(userId: string) {
  return jwt.sign({ sub: userId }, env.JWT_SECRET, { expiresIn: '7d' })
}
