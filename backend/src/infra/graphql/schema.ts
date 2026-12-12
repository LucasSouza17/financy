export const typeDefs = `#graphql
  type User { id: ID!, name: String!, email: String! }
  type AuthPayload { token: String!, user: User! }
  type Category { id: ID!, name: String!, description: String!, color: String!, icon: String! }
  type Transaction { id: ID!, description: String!, amount: Int!, type: String!, date: String!, category: Category! }
  input CategoryInput { name: String!, description: String!, color: String!, icon: String! }
  input TransactionInput { description: String!, amount: Int!, type: String!, date: String!, categoryId: ID! }

  type Query {
    me: User!
    categories: [Category!]!
    transactions: [Transaction!]!
  }

  type Mutation {
    register(name: String!, email: String!, password: String!): AuthPayload!
    login(email: String!, password: String!): AuthPayload!
    updateProfile(name: String!): User!
    createCategory(input: CategoryInput!): Category!
    updateCategory(id: ID!, input: CategoryInput!): Category!
    deleteCategory(id: ID!): Boolean!
    createTransaction(input: TransactionInput!): Transaction!
    updateTransaction(id: ID!, input: TransactionInput!): Transaction!
    deleteTransaction(id: ID!): Boolean!
  }
`
