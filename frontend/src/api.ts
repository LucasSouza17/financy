const endpoint =
  import.meta.env.VITE_BACKEND_URL || 'http://localhost:3333/graphql'

export async function graphql<T>(
  query: string,
  variables: Record<string, unknown> = {},
  token?: string,
): Promise<T> {
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ query, variables }),
  })
  if (!response.ok) throw new Error('Não foi possível conectar à API.')
  const result = await response.json()
  if (result.errors?.length)
    throw new Error(result.errors[0].message || 'Ocorreu um erro.')
  return result.data as T
}

export interface User {
  id: string
  name: string
  email: string
}
export interface Category {
  id: string
  name: string
  description: string
  color: string
  icon: string
}
export interface Transaction {
  id: string
  description: string
  amount: number
  type: 'INCOME' | 'EXPENSE'
  date: string
  category: Category
}

export const categoryFields = 'id name description color icon'
export const transactionFields = `id description amount type date category { ${categoryFields} }`
