import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { graphql, categoryFields, transactionFields } from '../api'
import type { Category, Transaction, User } from '../api'

interface Data {
  me: User
  categories: Category[]
  transactions: Transaction[]
}

export function useFinancy() {
  const queryClient = useQueryClient()
  const [token, setToken] = useState(
    () =>
      localStorage.getItem('financy-token') ||
      sessionStorage.getItem('financy-token') ||
      '',
  )
  const [error, setError] = useState('')
  const queryKey = ['financy', token]
  const query = useQuery({
    queryKey,
    enabled: Boolean(token),

    queryFn: () =>
      graphql<Data>(
        `query { me { id name email } categories { ${categoryFields} } transactions { ${transactionFields} } }`,
        {},
        token,
      ),
  })

  async function refresh() {
    await query.refetch({ throwOnError: true })
  }

  const deleteMutation = useMutation({
    mutationFn: ({
      kind,
      id,
    }: {
      kind: 'category' | 'transaction'
      id: string
    }) => {
      const operation =
        kind === 'category' ? 'deleteCategory' : 'deleteTransaction'
      return graphql(
        `mutation($id: ID!) { ${operation}(id: $id) }`,
        { id },
        token,
      )
    },
  })

  function login(nextToken: string, remember: boolean) {
    localStorage.removeItem('financy-token')
    sessionStorage.removeItem('financy-token')
    queryClient.removeQueries({ queryKey: ['financy'] })
    ;(remember ? localStorage : sessionStorage).setItem(
      'financy-token',
      nextToken,
    )
    setError('')
    setToken(nextToken)
  }

  function logout() {
    localStorage.removeItem('financy-token')
    sessionStorage.removeItem('financy-token')
    queryClient.removeQueries({ queryKey: ['financy'] })
    setToken('')
    setError('')
  }

  async function remove(kind: 'category' | 'transaction', id: string) {
    await deleteMutation.mutateAsync({ kind, id })
    await refresh()
    setError('')
  }

  return {
    token,
    user: query.data?.me || null,
    categories: query.data?.categories || [],
    transactions: query.data?.transactions || [],
    loading: Boolean(token) && query.isLoading,
    error:
      error ||
      (query.isError && !query.data
        ? 'Não foi possível carregar sua sessão. Verifique sua conexão ou entre novamente.'
        : ''),
    setError,
    login,
    logout,
    refresh,
    remove,
  }
}
