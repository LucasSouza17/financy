import { useState } from 'react'
import type { FormEvent } from 'react'
import { ArrowDownCircle, ArrowUpCircle } from 'lucide-react'
import { graphql, transactionFields } from '../../api'
import type { Category, Transaction } from '../../api'
import { Modal } from '../../components/Modal'
import { today } from '../../lib/format'

interface Props { item?: Transaction; categories: Category[]; token: string; onClose: () => void; onSaved: () => Promise<void> }

export function TransactionDialog({ item, categories, token, onClose, onSaved }: Props) {
  const [type, setType] = useState<'INCOME' | 'EXPENSE'>(item?.type || 'EXPENSE')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const input = { description: String(form.get('description')), amount: Math.round(Number(form.get('amount')) * 100), type, date: String(form.get('date')), categoryId: String(form.get('categoryId')) }
    try {
      setBusy(true); setError('')
      const operation = item ? 'updateTransaction' : 'createTransaction'
      await graphql(`mutation(${item ? '$id: ID!, ' : ''}$input: TransactionInput!) { ${operation}(${item ? 'id: $id, ' : ''}input: $input) { ${transactionFields} } }`, { input, ...(item ? { id: item.id } : {}) }, token)
      await onSaved()
    } catch (err) { setError((err as Error).message) } finally { setBusy(false) }
  }

  return <Modal title={item ? 'Editar transação' : 'Nova transação'} subtitle="Registre sua despesa ou receita" onClose={onClose}>
    <form className="editor-form" onSubmit={save}>
      <div className="type-selector"><button type="button" className={type === 'EXPENSE' ? 'selected expense' : ''} onClick={() => setType('EXPENSE')}><ArrowDownCircle size={16} />Despesa</button><button type="button" className={type === 'INCOME' ? 'selected income' : ''} onClick={() => setType('INCOME')}><ArrowUpCircle size={16} />Receita</button></div>
      <label>Descrição<input name="description" defaultValue={item?.description} maxLength={100} placeholder="Ex. Almoço no restaurante" required data-initial-focus /></label>
      <div className="form-row"><label>Data<input name="date" type="date" defaultValue={item?.date || today()} required /></label><label>Valor<input name="amount" type="number" min="0.01" max="10000000" step="0.01" defaultValue={item ? (item.amount / 100).toFixed(2) : ''} placeholder="R$ 0,00" required /></label></div>
      <label>Categoria<select name="categoryId" defaultValue={item?.category.id || ''} required><option value="" disabled>Selecione</option>{categories.map(category => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label>
      {!categories.length && <p className="hint">Crie uma categoria antes de adicionar uma transação.</p>}
      {error && <p className="error" role="alert">{error}</p>}
      <button className="button primary full" disabled={busy || !categories.length}>{busy ? 'Salvando...' : 'Salvar'}</button>
    </form>
  </Modal>
}
