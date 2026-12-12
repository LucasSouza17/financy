import { useState } from 'react'
import type { FormEvent } from 'react'
import { LogOut, Mail, UserRound } from 'lucide-react'
import { graphql } from '../../api'
import type { User } from '../../api'

export function ProfilePage({ user, token, onSaved, onLogout }: { user: User; token: string; onSaved: () => Promise<void>; onLogout: () => void }) {
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const initials = user.name.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase()

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const name = String(new FormData(event.currentTarget).get('name'))
    try {
      await graphql('mutation($name: String!) { updateProfile(name: $name) { id name email } }', { name }, token)
      await onSaved(); setError(''); setMessage('Alterações salvas.')
    } catch (err) { setError((err as Error).message); setMessage('') }
  }

  return <main className="profile-page"><section className="profile-card"><div className="profile-heading"><span className="avatar profile-avatar">{initials}</span><h1>{user.name}</h1><p>{user.email}</p></div>
    <form className="profile-form" onSubmit={submit}><label>Nome completo<span className="input-icon"><UserRound size={16} /><input name="name" defaultValue={user.name} minLength={2} maxLength={100} required /></span></label><label>E-mail<span className="input-icon"><Mail size={16} /><input value={user.email} disabled /></span><small>O e-mail não pode ser alterado</small></label>
      {error && <p className="error" role="alert">{error}</p>}{message && <p className="success" role="status">{message}</p>}
      <button className="button primary full">Salvar alterações</button><button type="button" className="button outline full" onClick={onLogout}><LogOut size={16} className="red" />Sair da conta</button>
    </form>
  </section></main>
}
