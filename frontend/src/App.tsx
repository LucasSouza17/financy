import { useState } from 'react'
import type { Category, Transaction } from './api'
import { Header } from './components/Header'
import { ConfirmationDialog } from './components/ConfirmationDialog'
import type { Page } from './components/Header'
import { AuthPage } from './features/auth/AuthPage'
import { ProfilePage } from './features/auth/ProfilePage'
import { CategoriesPage } from './features/categories/CategoriesPage'
import { CategoryDialog } from './features/categories/CategoryDialog'
import { DashboardPage } from './features/dashboard/DashboardPage'
import { TransactionDialog } from './features/transactions/TransactionDialog'
import { TransactionsPage } from './features/transactions/TransactionsPage'
import { useFinancy } from './hooks/useFinancy'

type Dialog =
  | { kind: 'transaction'; item?: Transaction }
  | { kind: 'category'; item?: Category }
  | null

export function App() {
  const data = useFinancy()
  const [page, setPage] = useState<Page>('dashboard')
  const [dialog, setDialog] = useState<Dialog>(null)
  const [pendingDelete, setPendingDelete] = useState<{
    kind: 'category' | 'transaction'
    id: string
    name: string
  } | null>(null)
  const [deleteError, setDeleteError] = useState('')
  const [deleting, setDeleting] = useState(false)

  if (data.loading) return <div className="center-message">Carregando...</div>
  if (!data.token) return <AuthPage onLogin={data.login} />
  if (!data.user)
    return (
      <div className="center-message">
        <div>
          <p>{data.error || 'Não foi possível carregar os dados.'}</p>
          <button className="button outline" onClick={data.logout}>
            Voltar ao login
          </button>
        </div>
      </div>
    )

  async function saved() {
    await data.refresh()
    setDialog(null)
    data.setError('')
  }

  function requestDelete(kind: 'category' | 'transaction', id: string) {
    const item =
      kind === 'category'
        ? data.categories.find((category) => category.id === id)
        : data.transactions.find((transaction) => transaction.id === id)
    if (!item) return
    setDeleteError('')
    setPendingDelete({
      kind,
      id,
      name: 'name' in item ? item.name : item.description,
    })
  }

  function cancelDelete() {
    if (!deleting) setPendingDelete(null)
  }

  async function confirmDelete() {
    if (!pendingDelete || deleting) return
    setDeleting(true)
    setDeleteError('')
    try {
      await data.remove(pendingDelete.kind, pendingDelete.id)
      setPendingDelete(null)
    } catch (err) {
      setDeleteError((err as Error).message)
    } finally {
      setDeleting(false)
    }
  }

  return (
    <>
      <Header page={page} setPage={setPage} user={data.user} />
      {data.error && (
        <div className="notice" role="alert">
          {data.error}
          <button onClick={() => data.setError('')}>Fechar</button>
        </div>
      )}
      {page === 'dashboard' && (
        <DashboardPage
          transactions={data.transactions}
          categories={data.categories}
          onNew={() => setDialog({ kind: 'transaction' })}
          onTransactions={() => setPage('transactions')}
          onCategories={() => setPage('categories')}
        />
      )}
      {page === 'transactions' && (
        <TransactionsPage
          transactions={data.transactions}
          categories={data.categories}
          onNew={() => setDialog({ kind: 'transaction' })}
          onEdit={(item) => setDialog({ kind: 'transaction', item })}
          onDelete={(id) => requestDelete('transaction', id)}
        />
      )}
      {page === 'categories' && (
        <CategoriesPage
          categories={data.categories}
          transactions={data.transactions}
          onNew={() => setDialog({ kind: 'category' })}
          onEdit={(item) => setDialog({ kind: 'category', item })}
          onDelete={(id) => requestDelete('category', id)}
        />
      )}
      {page === 'profile' && (
        <ProfilePage
          user={data.user}
          token={data.token}
          onSaved={data.refresh}
          onLogout={() => {
            data.logout()
            setPage('dashboard')
          }}
        />
      )}
      {dialog?.kind === 'transaction' && (
        <TransactionDialog
          item={dialog.item}
          categories={data.categories}
          token={data.token}
          onClose={() => setDialog(null)}
          onSaved={saved}
        />
      )}
      {dialog?.kind === 'category' && (
        <CategoryDialog
          item={dialog.item}
          token={data.token}
          onClose={() => setDialog(null)}
          onSaved={saved}
        />
      )}
      {pendingDelete && (
        <ConfirmationDialog
          title={`Excluir ${pendingDelete.kind === 'category' ? 'categoria' : 'transação'}?`}
          description={`Tem certeza que deseja excluir “${pendingDelete.name}”?`}
          error={deleteError}
          busy={deleting}
          onCancel={cancelDelete}
          onConfirm={confirmDelete}
        />
      )}
    </>
  )
}
