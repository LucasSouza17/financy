import { ArrowUpDown, Pencil, Plus, Tag, Trash2 } from 'lucide-react'
import type { Category, Transaction } from '../../api'
import { CategoryBadge, CategorySymbol } from '../../components/CategoryBadge'
import { PageHeading } from '../../components/PageHeading'
import { CategoryIcon } from '../../lib/categories'

interface Props {
  categories: Category[]
  transactions: Transaction[]
  onNew: () => void
  onEdit: (item: Category) => void
  onDelete: (id: string) => void
}

export function CategoriesPage({
  categories,
  transactions,
  onNew,
  onEdit,
  onDelete,
}: Props) {
  const count = (id: string) =>
    transactions.filter((item) => item.category.id === id).length

  const mostUsed = [...categories].sort((a, b) => count(b.id) - count(a.id))[0]

  return (
    <main className="workspace">
      <PageHeading
        title="Categorias"
        description="Organize suas transações por categorias"
        action="Nova categoria"
        onAction={onNew}
      />
      <div className="category-stats">
        <article>
          <Tag size={23} />
          <div>
            <strong>{categories.length}</strong>
            <span>Total de categorias</span>
          </div>
        </article>
        <article>
          <ArrowUpDown size={23} className="purple" />
          <div>
            <strong>{transactions.length}</strong>
            <span>Total de transações</span>
          </div>
        </article>
        <article>
          <span style={{ color: mostUsed?.color || '#2563eb' }}>
            <CategoryIcon name={mostUsed?.icon || 'tag'} size={23} />
          </span>
          <div>
            <strong>{mostUsed?.name || '—'}</strong>
            <span>Categoria mais utilizada</span>
          </div>
        </article>
      </div>
      <div className="category-grid">
        {categories.map((category) => (
          <article className="category-card" key={category.id}>
            <div className="category-top">
              <CategorySymbol category={category} />
              <div className="card-actions">
                <button
                  className="icon-button bordered danger"
                  aria-label={`Excluir ${category.name}`}
                  onClick={() => onDelete(category.id)}
                >
                  <Trash2 size={16} />
                </button>
                <button
                  className="icon-button bordered"
                  aria-label={`Editar ${category.name}`}
                  onClick={() => onEdit(category)}
                >
                  <Pencil size={16} />
                </button>
              </div>
            </div>
            <h3>{category.name}</h3>
            <p>{category.description || 'Sem descrição'}</p>
            <div className="category-bottom">
              <CategoryBadge category={category} />
              <span>
                {count(category.id)}{' '}
                {count(category.id) === 1 ? 'item' : 'itens'}
              </span>
            </div>
          </article>
        ))}
        {!categories.length && (
          <div className="panel empty category-empty">
            <p>Nenhuma categoria cadastrada.</p>
            <button className="link" onClick={onNew}>
              <Plus size={16} /> Criar categoria
            </button>
          </div>
        )}
      </div>
    </main>
  )
}
