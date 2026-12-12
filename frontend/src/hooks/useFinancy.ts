import { useCallback, useEffect, useState } from 'react'
import { graphql, categoryFields, transactionFields } from '../api'
import type { Category, Transaction, User } from '../api'

interface Data { me: User; categories: Category[]; transactions: Transaction[] }

export function useFinancy() {
  const [token, setToken] = useState(() => localStorage.getItem('financy-token') || sessionStorage.getItem('financy-token') || '')
  const [user, setUser] = useState<User | null>(null)
  const [categories, setCategories] = useState<Category[]>([])
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(Boolean(token))
  const [error, setError] = useState('')

  const refresh = useCallback(async () => {
    const data = await graphql<Data>(`query { me { id name email } categories { ${categoryFields} } transactions { ${transactionFields} } }`, {}, token)
    setUser(data.me)
    setCategories(data.categories)
    setTransactions(data.transactions)
  }, [token])

  useEffect(() => {
    if (!token) { setLoading(false); return }
    let active = true
    setLoading(true)
    graphql<Data>(`query { me { id name email } categories { ${categoryFields} } transactions { ${transactionFields} } }`, {}, token)
      .then(data => { if (active) { setUser(data.me); setCategories(data.categories); setTransactions(data.transactions) } })
      .catch(() => { if (active) setError('Não foi possível carregar sua sessão. Verifique sua conexão ou entre novamente.') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [token])

  function login(nextToken: string, remember: boolean) {
    localStorage.removeItem('financy-token')
    sessionStorage.removeItem('financy-token')
    ;(remember ? localStorage : sessionStorage).setItem('financy-token', nextToken)
    setError('')
    setToken(nextToken)
  }

  function logout() {
    localStorage.removeItem('financy-token')
    sessionStorage.removeItem('financy-token')
    setToken(''); setUser(null); setCategories([]); setTransactions([]); setError('')
  }

  async function remove(kind: 'category' | 'transaction', id: string) {
    const operation = kind === 'category' ? 'deleteCategory' : 'deleteTransaction'
    await graphql(`mutation($id: ID!) { ${operation}(id: $id) }`, { id }, token)
    await refresh()
    setError('')
  }

  return { token, user, categories, transactions, loading, error, setError, login, logout, refresh, remove }
}
