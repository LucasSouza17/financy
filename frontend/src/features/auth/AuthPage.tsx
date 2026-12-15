import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { z } from 'zod'
import {
  Eye,
  EyeOff,
  LockKeyhole,
  LogIn,
  Mail,
  UserRound,
  UserRoundPlus,
} from 'lucide-react'
import { graphql } from '../../api'
import { Brand } from '../../components/Brand'
import { Button } from '../../components/ui/button'

const authSchema = z.object({
  name: z.string(),
  email: z.string().trim().email('Informe um e-mail válido.'),
  password: z
    .string()
    .min(6, 'A senha deve ter pelo menos 6 caracteres.')
    .max(72),
  remember: z.boolean(),
})
type AuthForm = z.infer<typeof authSchema>

export function AuthPage({
  onLogin,
}: {
  onLogin: (token: string, remember: boolean) => void
}) {
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const isLogin = mode === 'login'
  const {
    register,
    handleSubmit,
    setError: setFieldError,
    clearErrors,
    formState: { errors },
  } = useForm<AuthForm>({
    resolver: zodResolver(authSchema),
    defaultValues: { name: '', email: '', password: '', remember: false },
  })
  const mutation = useMutation({
    mutationFn: (values: AuthForm) => {
      const query = isLogin
        ? 'mutation($email: String!, $password: String!) { login(email: $email, password: $password) { token } }'
        : 'mutation($name: String!, $email: String!, $password: String!) { register(name: $name, email: $email, password: $password) { token } }'
      return graphql<{
        login?: { token: string }
        register?: { token: string }
      }>(query, {
        name: values.name,
        email: values.email,
        password: values.password,
      })
    },
  })

  async function submit(values: AuthForm) {
    if (!isLogin && values.name.trim().length < 2) {
      setFieldError('name', { message: 'Informe seu nome completo.' })
      return
    }
    try {
      setError('')
      const result = await mutation.mutateAsync(values)
      onLogin(
        (result.login || result.register)!.token,
        isLogin && values.remember,
      )
    } catch (err) {
      setError((err as Error).message)
    }
  }

  return (
    <main className="auth-page">
      <Brand large />
      <section className="auth-card">
        <div className="auth-heading">
          <h1>{isLogin ? 'Fazer login' : 'Criar conta'}</h1>
          <p>
            {isLogin
              ? 'Entre na sua conta para continuar'
              : 'Comece a controlar suas finanças ainda hoje'}
          </p>
        </div>
        <form className="auth-form" onSubmit={handleSubmit(submit)} noValidate>
          {!isLogin && (
            <label>
              Nome completo
              <span className="input-icon">
                <UserRound size={16} />
                <input {...register('name')} placeholder="Seu nome completo" />
              </span>
              {errors.name && (
                <small className="error">{errors.name.message}</small>
              )}
            </label>
          )}
          <label>
            E-mail
            <span className="input-icon">
              <Mail size={16} />
              <input
                {...register('email')}
                type="email"
                placeholder="mail@exemplo.com"
              />
            </span>
            {errors.email && (
              <small className="error">{errors.email.message}</small>
            )}
          </label>
          <label>
            Senha
            <span className="input-icon">
              <LockKeyhole size={16} />
              <input
                {...register('password')}
                type={showPassword ? 'text' : 'password'}
                placeholder="Digite sua senha"
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
              >
                {showPassword ? <Eye size={16} /> : <EyeOff size={16} />}
              </button>
            </span>
            {errors.password ? (
              <small className="error">{errors.password.message}</small>
            ) : (
              !isLogin && <small>Mínimo de 6 caracteres</small>
            )}
          </label>
          {isLogin && (
            <div className="auth-options">
              <label className="checkbox">
                <input type="checkbox" {...register('remember')} /> Lembrar-me
              </label>
            </div>
          )}
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          <Button className="full w-full" disabled={mutation.isPending}>
            {mutation.isPending
              ? 'Aguarde...'
              : isLogin
                ? 'Entrar'
                : 'Criar conta'}
          </Button>
        </form>
        <div className="divider">
          <span>ou</span>
        </div>
        <div className="auth-switch">
          <p>{isLogin ? 'Ainda não tem uma conta?' : 'Já tem uma conta?'}</p>
          <Button
            variant="outline"
            className="full w-full"
            onClick={() => {
              setMode(isLogin ? 'register' : 'login')
              setError('')
              clearErrors()
            }}
          >
            {isLogin ? <UserRoundPlus size={16} /> : <LogIn size={16} />}
            {isLogin ? 'Criar conta' : 'Fazer login'}
          </Button>
        </div>
      </section>
    </main>
  )
}
