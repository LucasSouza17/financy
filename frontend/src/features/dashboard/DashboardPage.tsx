import {
  ArrowDownCircle,
  ArrowUpCircle,
  ChevronRight,
  Plus,
  Wallet,
} from 'lucide-react'
import type { Category, Transaction } from '../../api'
import { CategoryBadge, CategorySymbol } from '../../components/CategoryBadge'
import { formatDate, formatMoney } from '../../lib/format'

interface Props {
  transactions: Transaction[]
  categories: Category[]
  onNew: () => void
  onTransactions: () => void
  onCategories: () => void
}

export function DashboardPage({
  transactions,
  categories,
  onNew,
  onTransactions,
  onCategories,
}: Props) {
  const income = transactions
    .filter((item) => item.type === 'INCOME')
    .reduce((sum, item) => sum + item.amount, 0)
  const expense = transactions
    .filter((item) => item.type === 'EXPENSE')
    .reduce((sum, item) => sum + item.amount, 0)
  const currentMonth = new Date().toLocaleDateString('sv-SE').slice(0, 7)
  const monthItems = transactions.filter((item) =>
    item.date.startsWith(currentMonth),
  )

  const monthly = (type: Transaction['type']) =>
    monthItems
      .filter((item) => item.type === type)
      .reduce((sum, item) => sum + item.amount, 0)

  const summary = [
    {
      title: 'Saldo total',
      value: income - expense,
      icon: <Wallet size={20} />,
      tone: 'purple',
    },
    {
      title: 'Receitas do mês',
      value: monthly('INCOME'),
      icon: <ArrowUpCircle size={20} />,
      tone: 'green',
    },
    {
      title: 'Despesas do mês',
      value: monthly('EXPENSE'),
      icon: <ArrowDownCircle size={20} />,
      tone: 'red',
    },
  ]

  return (
    <main className="workspace dashboard">
      <div className="summary-grid">
        {summary.map((item) => (
          <article className="summary-card" key={item.title}>
            <div className="summary-title">
              <span className={item.tone}>{item.icon}</span>
              {item.title}
            </div>
            <strong>{formatMoney(item.value)}</strong>
          </article>
        ))}
      </div>
      <div className="dashboard-grid">
        <section className="panel">
          <div className="panel-header">
            <h2>Transações recentes</h2>
            <button className="link" onClick={onTransactions}>
              Ver todas <ChevronRight size={16} />
            </button>
          </div>
          {transactions.length ? (
            transactions.slice(0, 5).map((item) => (
              <div className="recent-row" key={item.id}>
                <CategorySymbol category={item.category} />
                <div className="recent-name">
                  <strong>{item.description}</strong>
                  <span>{formatDate(item.date)}</span>
                </div>
                <CategoryBadge category={item.category} />
                <strong className="recent-amount">
                  {item.type === 'INCOME' ? '+' : '-'}{' '}
                  {formatMoney(item.amount)}
                </strong>
                <span className={item.type === 'INCOME' ? 'green' : 'red'}>
                  {item.type === 'INCOME' ? (
                    <ArrowUpCircle size={16} />
                  ) : (
                    <ArrowDownCircle size={16} />
                  )}
                </span>
              </div>
            ))
          ) : (
            <p className="empty">Nenhuma transação cadastrada.</p>
          )}
          <button className="panel-action" onClick={onNew}>
            <Plus size={18} /> Nova transação
          </button>
        </section>
        <section className="panel">
          <div className="panel-header">
            <h2>Categorias</h2>
            <button className="link" onClick={onCategories}>
              Gerenciar <ChevronRight size={16} />
            </button>
          </div>
          <div className="dashboard-categories">
            {categories.length ? (
              categories.slice(0, 5).map((category) => {
                const items = transactions.filter(
                  (item) => item.category.id === category.id,
                )
                return (
                  <div className="dashboard-category" key={category.id}>
                    <CategoryBadge category={category} />
                    <span>
                      {items.length} {items.length === 1 ? 'item' : 'itens'}
                    </span>
                    <strong>
                      {formatMoney(
                        items.reduce((sum, item) => sum + item.amount, 0),
                      )}
                    </strong>
                  </div>
                )
              })
            ) : (
              <p className="empty">Nenhuma categoria cadastrada.</p>
            )}
          </div>
        </section>
      </div>
    </main>
  )
}
