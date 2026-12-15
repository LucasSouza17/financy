import { Brand } from './Brand'
import type { User } from '../api'

export type Page = 'dashboard' | 'transactions' | 'categories' | 'profile'

export function Header({
  page,
  setPage,
  user,
}: {
  page: Page
  setPage: (page: Page) => void
  user: User
}) {
  const initials = user.name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase()
  const links: { page: Page; label: string }[] = [
    { page: 'dashboard', label: 'Dashboard' },
    { page: 'transactions', label: 'Transações' },
    { page: 'categories', label: 'Categorias' },
  ]

  return (
    <header className="header">
      <div className="header-inner">
        <button
          className="brand-button"
          onClick={() => setPage('dashboard')}
          aria-label="Ir para dashboard"
        >
          <Brand />
        </button>
        <nav aria-label="Navegação principal">
          {links.map((link) => (
            <button
              key={link.page}
              className={page === link.page ? 'active' : ''}
              onClick={() => setPage(link.page)}
            >
              {link.label}
            </button>
          ))}
        </nav>
        <button
          className="avatar"
          onClick={() => setPage('profile')}
          aria-label="Meu perfil"
        >
          {initials}
        </button>
      </div>
    </header>
  )
}
