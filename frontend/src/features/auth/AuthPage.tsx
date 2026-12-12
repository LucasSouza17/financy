import { useState } from 'react'
import type { FormEvent } from 'react'
import { Eye, EyeOff, LockKeyhole, LogIn, Mail, UserRound, UserRoundPlus } from 'lucide-react'
import { graphql } from '../../api'
import { Brand } from '../../components/Brand'

export function AuthPage({ onLogin }: { onLogin: (token: string, remember: boolean) => void }) {
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const isLogin = mode === 'login'

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const variables = { name: String(form.get('name') || ''), email: String(form.get('email')), password: String(form.get('password')) }
    const query = isLogin
      ? 'mutation($email: String!, $password: String!) { login(email: $email, password: $password) { token } }'
      : 'mutation($name: String!, $email: String!, $password: String!) { register(name: $name, email: $email, password: $password) { token } }'
    try {
      setBusy(true); setError('')
      const result = await graphql<{ login?: { token: string }; register?: { token: string } }>(query, variables)
      onLogin((result.login || result.register)!.token, isLogin && form.has('remember'))
    } catch (err) { setError((err as Error).message) } finally { setBusy(false) }
  }

  return <main className="auth-page"><Brand large /><section className="auth-card">
    <div className="auth-heading"><h1>{isLogin ? 'Fazer login' : 'Criar conta'}</h1><p>{isLogin ? 'Entre na sua conta para continuar' : 'Comece a controlar suas finanças ainda hoje'}</p></div>
    <form className="auth-form" onSubmit={submit}>
      {!isLogin && <label>Nome completo<span className="input-icon"><UserRound size={16} /><input name="name" placeholder="Seu nome completo" minLength={2} required /></span></label>}
      <label>E-mail<span className="input-icon"><Mail size={16} /><input name="email" type="email" placeholder="mail@exemplo.com" required /></span></label>
      <label>Senha<span className="input-icon"><LockKeyhole size={16} /><input name="password" type={showPassword ? 'text' : 'password'} placeholder="Digite sua senha" minLength={6} required /><button type="button" className="password-toggle" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}>{showPassword ? <Eye size={16} /> : <EyeOff size={16} />}</button></span>{!isLogin && <small>Mínimo de 6 caracteres</small>}</label>
      {isLogin && <div className="auth-options"><label className="checkbox"><input type="checkbox" name="remember" /> Lembrar-me</label></div>}
      {error && <p className="error" role="alert">{error}</p>}
      <button className="button primary full" disabled={busy}>{busy ? 'Aguarde...' : isLogin ? 'Entrar' : 'Criar conta'}</button>
    </form>
    <div className="divider"><span>ou</span></div>
    <div className="auth-switch"><p>{isLogin ? 'Ainda não tem uma conta?' : 'Já tem uma conta?'}</p><button className="button outline full" onClick={() => { setMode(isLogin ? 'register' : 'login'); setError('') }}>{isLogin ? <UserRoundPlus size={16} /> : <LogIn size={16} />}{isLogin ? 'Criar conta' : 'Fazer login'}</button></div>
  </section></main>
}
