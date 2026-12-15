import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { z } from 'zod'
import { LogOut, Mail, UserRound } from 'lucide-react'
import { graphql } from '../../api'
import type { User } from '../../api'
import { Button } from '../../components/ui/button'

const profileSchema = z.object({
  name: z.string().trim().min(2, 'Informe seu nome completo.').max(100),
})
type ProfileForm = z.infer<typeof profileSchema>

export function ProfilePage({
  user,
  token,
  onSaved,
  onLogout,
}: {
  user: User
  token: string
  onSaved: () => Promise<void>
  onLogout: () => void
}) {
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: user.name },
  })
  const initials = user.name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase()
  const mutation = useMutation({
    mutationFn: (values: ProfileForm) =>
      graphql(
        'mutation($name: String!) { updateProfile(name: $name) { id name email } }',
        values,
        token,
      ),
  })

  async function submit(values: ProfileForm) {
    try {
      await mutation.mutateAsync(values)
      await onSaved()
      setError('')
      setMessage('Alterações salvas.')
    } catch (err) {
      setError((err as Error).message)
      setMessage('')
    }
  }

  return (
    <main className="profile-page">
      <section className="profile-card">
        <div className="profile-heading">
          <span className="avatar profile-avatar">{initials}</span>
          <h1>{user.name}</h1>
          <p>{user.email}</p>
        </div>
        <form
          className="profile-form"
          onSubmit={handleSubmit(submit)}
          noValidate
        >
          <label>
            Nome completo
            <span className="input-icon">
              <UserRound size={16} />
              <input {...register('name')} maxLength={100} />
            </span>
            {errors.name && (
              <small className="error">{errors.name.message}</small>
            )}
          </label>
          <label>
            E-mail
            <span className="input-icon">
              <Mail size={16} />
              <input value={user.email} disabled />
            </span>
            <small>O e-mail não pode ser alterado</small>
          </label>
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          {message && (
            <p className="success" role="status">
              {message}
            </p>
          )}
          <Button className="full w-full" disabled={mutation.isPending}>
            {mutation.isPending ? 'Salvando...' : 'Salvar alterações'}
          </Button>
          <Button
            type="button"
            variant="outline"
            className="full w-full"
            onClick={onLogout}
          >
            <LogOut size={16} className="red" />
            Sair da conta
          </Button>
        </form>
      </section>
    </main>
  )
}
