import assert from 'node:assert/strict'

const url = process.env.API_URL || 'http://localhost:3333/graphql'
const suffix = `${Date.now()}-${Math.random().toString(36).slice(2)}`

async function request(query, variables = {}, token) {
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ query, variables }),
  })
  return response.json()
}

async function register(name) {
  const result = await request(
    'mutation($name:String!, $email:String!, $password:String!) { register(name:$name, email:$email, password:$password) { token } }',
    { name, email: `${name}-${suffix}@example.com`, password: 'senha123' },
  )
  assert.ok(result.data?.register.token, JSON.stringify(result.errors))
  return result.data.register.token
}

const alice = await register('Alice')
const bob = await register('Bob')
const profile = await request(
  'mutation($name:String!) { updateProfile(name:$name) { name } }',
  { name: 'Alice Atualizada' },
  alice,
)
assert.equal(profile.data.updateProfile.name, 'Alice Atualizada')
const unauthorizedProfile = await request(
  'mutation { updateProfile(name:"Sem acesso") { name } }',
)
assert.ok(unauthorizedProfile.errors)
const login = await request(
  'mutation($email:String!, $password:String!) { login(email:$email, password:$password) { token } }',
  { email: `Alice-${suffix}@example.com`, password: 'senha123' },
)
assert.ok(login.data?.login.token)
const input = {
  name: 'Mercado',
  description: 'Compras',
  color: '#16a34a',
  icon: 'tag',
}
const created = await request(
  'mutation($input:CategoryInput!) { createCategory(input:$input) { id name } }',
  { input },
  alice,
)
const categoryId = created.data.createCategory.id
const listedCategories = await request('{ categories { id name } }', {}, alice)
assert.ok(
  listedCategories.data.categories.some(
    (category) => category.id === categoryId,
  ),
)
const editedCategory = await request(
  'mutation($id:ID!, $input:CategoryInput!) { updateCategory(id:$id, input:$input) { name } }',
  { id: categoryId, input: { ...input, name: 'Alimentação' } },
  alice,
)
assert.equal(editedCategory.data.updateCategory.name, 'Alimentação')
const transaction = {
  description: 'Compras',
  amount: 1250,
  type: 'EXPENSE',
  date: '2026-12-01',
  categoryId,
}
const createdTransaction = await request(
  'mutation($input:TransactionInput!) { createTransaction(input:$input) { id amount category { id } } }',
  { input: transaction },
  alice,
)
assert.equal(createdTransaction.data.createTransaction.amount, 1250)
const transactionId = createdTransaction.data.createTransaction.id
const listedTransactions = await request('{ transactions { id } }', {}, alice)
assert.ok(
  listedTransactions.data.transactions.some(
    (item) => item.id === transactionId,
  ),
)

const hidden = await request(
  '{ categories { id } transactions { id } }',
  {},
  bob,
)
assert.deepEqual(hidden.data.categories, [])
assert.deepEqual(hidden.data.transactions, [])
const denied = await request(
  'mutation($id:ID!) { deleteTransaction(id:$id) }',
  { id: transactionId },
  bob,
)
assert.ok(denied.errors)
const deniedTransactionUpdate = await request(
  'mutation($id:ID!, $input:TransactionInput!) { updateTransaction(id:$id, input:$input) { id } }',
  { id: transactionId, input: transaction },
  bob,
)
assert.ok(deniedTransactionUpdate.errors)
const deniedCategoryUpdate = await request(
  'mutation($id:ID!, $input:CategoryInput!) { updateCategory(id:$id, input:$input) { id } }',
  { id: categoryId, input },
  bob,
)
assert.ok(deniedCategoryUpdate.errors)
const deniedCategoryDelete = await request(
  'mutation($id:ID!) { deleteCategory(id:$id) }',
  { id: categoryId },
  bob,
)
assert.ok(deniedCategoryDelete.errors)
const noToken = await request('{ categories { id } }')
assert.ok(noToken.errors)
const foreignCategory = await request(
  'mutation($input:TransactionInput!) { createTransaction(input:$input) { id } }',
  { input: transaction },
  bob,
)
assert.ok(foreignCategory.errors)
const updated = await request(
  'mutation($id:ID!, $input:TransactionInput!) { updateTransaction(id:$id, input:$input) { amount } }',
  { id: transactionId, input: { ...transaction, amount: 9900 } },
  alice,
)
assert.equal(updated.data.updateTransaction.amount, 9900)
const blocked = await request(
  'mutation($id:ID!) { deleteCategory(id:$id) }',
  { id: categoryId },
  alice,
)
assert.ok(blocked.errors)
assert.equal(
  (
    await request(
      'mutation($id:ID!) { deleteTransaction(id:$id) }',
      { id: transactionId },
      alice,
    )
  ).data.deleteTransaction,
  true,
)
assert.equal(
  (
    await request(
      'mutation($id:ID!) { deleteCategory(id:$id) }',
      { id: categoryId },
      alice,
    )
  ).data.deleteCategory,
  true,
)
console.log(
  'Fluxos de transações, categorias e isolamento entre usuários passaram.',
)
