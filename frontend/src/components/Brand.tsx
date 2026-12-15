import logo from '../assets/logo.svg'
import logoLarge from '../assets/logo-large.svg'

export function Brand({ large = false }: { large?: boolean }) {
  return (
    <img
      className={large ? 'brand brand-large' : 'brand'}
      src={large ? logoLarge : logo}
      alt="Financy"
    />
  )
}
