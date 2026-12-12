import { useState } from 'react'
import type { FormEvent } from 'react'
import { graphql, categoryFields } from '../../api'
import type { Category } from '../../api'
import { Modal } from '../../components/Modal'
import { categoryIcons, colors } from '../../lib/categories'
import { iconAssets } from '../../lib/iconAssets'

interface Props { item?: Category; token: string; onClose: () => void; onSaved: () => Promise<void> }

export function CategoryDialog({ item, token, onClose, onSaved }: Props) {
  const [icon, setIcon] = useState(item?.icon || 'briefcase-business')
  const [color, setColor] = useState(item?.color || colors[0])
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const input = { name: String(form.get('name')), description: String(form.get('description')), color, icon }
    try {
      setBusy(true); setError('')
      const operation = item ? 'updateCategory' : 'createCategory'
      await graphql(`mutation(${item ? '$id: ID!, ' : ''}$input: CategoryInput!) { ${operation}(${item ? 'id: $id, ' : ''}input: $input) { ${categoryFields} } }`, { input, ...(item ? { id: item.id } : {}) }, token)
      await onSaved()
    } catch (err) { setError((err as Error).message) } finally { setBusy(false) }
  }

  return <Modal title={item ? 'Editar categoria' : 'Nova categoria'} subtitle="Organize suas transações com categorias" onClose={onClose}>
    <form className="editor-form" onSubmit={save}>
      <label>Título<input name="name" defaultValue={item?.name} maxLength={60} placeholder="Ex. Alimentação" required data-initial-focus /></label>
      <label>Descrição<input name="description" defaultValue={item?.description} maxLength={160} placeholder="Descrição da categoria" /><small>Opcional</small></label>
      <fieldset><legend>Ícone</legend><div className="icon-grid">{Object.keys(categoryIcons).filter(name => name !== 'tag').map(name => <button key={name} type="button" className={`icon-choice ${icon === name ? 'selected' : ''}`} aria-label={name} aria-pressed={icon === name} onClick={() => setIcon(name)}><img src={iconAssets[name]} alt="" /></button>)}</div></fieldset>
      <fieldset><legend>Cor</legend><div className="color-grid">{colors.map(value => <button key={value} type="button" className={`color-choice ${color === value ? 'selected' : ''}`} aria-label={`Cor ${value}`} aria-pressed={color === value} onClick={() => setColor(value)}><span style={{ backgroundColor: value }} /></button>)}</div></fieldset>
      {error && <p className="error" role="alert">{error}</p>}
      <button className="button primary full" disabled={busy}>{busy ? 'Salvando...' : 'Salvar'}</button>
    </form>
  </Modal>
}
