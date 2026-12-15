import { useMemo, useState } from 'react'
import {
  ArrowDownCircle,
  ArrowUpCircle,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Search,
  Trash2,
} from 'lucide-react'
import type { Category, Transaction } from '../../api'
import { CategoryBadge, CategorySymbol } from '../../components/CategoryBadge'
import { PageHeading } from '../../components/PageHeading'
import { formatDate, formatMoney } from '../../lib/format'

interface Props {
  transactions: Transaction[]
  categories: Category[]
  onNew: () => void
  onEdit: (item: Transaction) => void
  onDelete: (id: string) => void
}

export function TransactionsPage({
  transactions,
  categories,
  onNew,
  onEdit,
  onDelete,
}: Props) {
  const [search, setSearch] = useState('')
  const [type, setType] = useState('')
  const [category, setCategory] = useState('')
  const [period, setPeriod] = useState('')
  const [page, setPage] = useState(1)
  const periods = [
    ...new Set(transactions.map((item) => item.date.slice(0, 7))),
  ]
    .sort()
    .reverse()
  const filtered = useMemo(
    () =>
      transactions.filter(
        (item) =>
          item.description.toLowerCase().includes(search.toLowerCase()) &&
          (!type || item.type === type) &&
          (!category || item.category.id === category) &&
          (!period || item.date.startsWith(period)),
      ),
    [transactions, search, type, category, period],
  )
  const pages = Math.max(1, Math.ceil(filtered.length / 10))
  const current = Math.min(page, pages)
  const shown = filtered.slice((current - 1) * 10, current * 10)

  return (
    <main className="workspace">
      <PageHeading
        title="Transações"
        description="Gerencie todas as suas transações financeiras"
        action="Nova transação"
        onAction={onNew}
      />
      <div className="filters panel">
        <label>
          Buscar
          <span className="input-icon">
            <Search size={16} />
            <input
              placeholder="Buscar por descrição"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value)
                setPage(1)
              }}
            />
          </span>
        </label>
        <label>
          Tipo
          <select
            value={type}
            onChange={(event) => {
              setType(event.target.value)
              setPage(1)
            }}
          >
            <option value="">Todos</option>
            <option value="INCOME">Entrada</option>
            <option value="EXPENSE">Saída</option>
          </select>
        </label>
        <label>
          Categoria
          <select
            value={category}
            onChange={(event) => {
              setCategory(event.target.value)
              setPage(1)
            }}
          >
            <option value="">Todas</option>
            {categories.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Período
          <select
            value={period}
            onChange={(event) => {
              setPeriod(event.target.value)
              setPage(1)
            }}
          >
            <option value="">Todos os períodos</option>
            {periods.map((item) => (
              <option key={item} value={item}>
                {new Date(`${item}-01T12:00:00`).toLocaleDateString('pt-BR', {
                  month: 'long',
                  year: 'numeric',
                })}
              </option>
            ))}
          </select>
        </label>
      </div>
      <section className="panel table-panel">
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Descrição</th>
                <th>Data</th>
                <th>Categoria</th>
                <th>Tipo</th>
                <th className="align-right">Valor</th>
                <th className="align-right">Ações</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((item) => (
                <tr key={item.id}>
                  <td>
                    <div className="table-description">
                      <CategorySymbol category={item.category} />
                      <strong>{item.description}</strong>
                    </div>
                  </td>
                  <td>{formatDate(item.date)}</td>
                  <td>
                    <CategoryBadge category={item.category} />
                  </td>
                  <td>
                    <span
                      className={`transaction-type ${item.type === 'INCOME' ? 'green' : 'red'}`}
                    >
                      {item.type === 'INCOME' ? (
                        <ArrowUpCircle size={16} />
                      ) : (
                        <ArrowDownCircle size={16} />
                      )}
                      {item.type === 'INCOME' ? 'Entrada' : 'Saída'}
                    </span>
                  </td>
                  <td className="align-right">
                    <strong>
                      {item.type === 'INCOME' ? '+' : '-'}{' '}
                      {formatMoney(item.amount)}
                    </strong>
                  </td>
                  <td>
                    <div className="table-actions">
                      <button
                        className="icon-button bordered danger"
                        aria-label={`Excluir ${item.description}`}
                        onClick={() => onDelete(item.id)}
                      >
                        <Trash2 size={16} />
                      </button>
                      <button
                        className="icon-button bordered"
                        aria-label={`Editar ${item.description}`}
                        onClick={() => onEdit(item)}
                      >
                        <Pencil size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!shown.length && (
            <p className="empty">Nenhuma transação encontrada.</p>
          )}
        </div>
        <div className="pagination">
          <span>
            {filtered.length ? (current - 1) * 10 + 1 : 0} a{' '}
            {Math.min(current * 10, filtered.length)} | {filtered.length}{' '}
            resultados
          </span>
          <div>
            <button
              className="icon-button bordered"
              aria-label="Página anterior"
              disabled={current === 1}
              onClick={() => setPage(current - 1)}
            >
              <ChevronLeft size={16} />
            </button>
            <span className="page-number">{current}</span>
            <button
              className="icon-button bordered"
              aria-label="Próxima página"
              disabled={current === pages}
              onClick={() => setPage(current + 1)}
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </section>
    </main>
  )
}
