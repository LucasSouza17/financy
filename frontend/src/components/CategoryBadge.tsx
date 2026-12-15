import type { Category } from '../api'
import { CategoryIcon } from '../lib/categories'

export function CategoryBadge({ category }: { category: Category }) {
  return (
    <span
      className="category-badge"
      style={{ color: category.color, backgroundColor: `${category.color}20` }}
    >
      {category.name}
    </span>
  )
}

export function CategorySymbol({ category }: { category: Category }) {
  return (
    <span
      className="category-symbol"
      style={{ color: category.color, backgroundColor: `${category.color}20` }}
    >
      <CategoryIcon name={category.icon} />
    </span>
  )
}
