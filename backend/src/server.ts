import { ApolloServer } from '@apollo/server'
import { expressMiddleware } from '@as-integrations/express4'
import cors from 'cors'
import express from 'express'
import { env } from './env'
import { createContext } from './infra/auth/context'
import type { Context } from './infra/auth/context'
import { resolvers } from './infra/graphql/resolvers'
import { typeDefs } from './infra/graphql/schema'

async function main() {
  const app = express()
  const server = new ApolloServer<Context>({ typeDefs, resolvers })

  await server.start()

  app.use(
    '/graphql',
    cors(),
    express.json(),
    expressMiddleware(server, {
      context: async ({ req }) => createContext(req.headers.authorization),
    }),
  )

  app.listen(env.PORT, () => {
    console.log(`API disponível em http://localhost:${env.PORT}/graphql`)
  })
}

main().catch((error) => {
  console.error('Erro ao iniciar a API:', error)
  process.exitCode = 1
})
