import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { z } from 'zod'
import { ArrowDownCircle, ArrowUpCircle } from 'lucide-react'
import { graphql, transactionFields } from '../../api'
import type { Category, Transaction } from '../../api'
import { Modal } from '../../components/Modal'
import { Button } from '../../components/ui/button'
import { today } from '../../lib/format'

const transactionSchema = z.object({
  description: z.string().trim().min(1, 'Informe a descrição.').max(100),
  amount: z
    .string()
    .refine(
      (value) => Number(value) > 0 && Number(value) <= 10000000,
      'Informe um valor válido.',
    ),
  type: z.enum(['INCOME', 'EXPENSE']),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Informe a data.'),
  categoryId: z.string().min(1, 'Selecione uma categoria.'),
})
type TransactionForm = z.infer<typeof transactionSchema>
interface Props {
  item?: Transaction
  categories: Category[]
  token: string
  onClose: () => void
  onSaved: () => Promise<void>
}

export function TransactionDialog({
  item,
  categories,
  token,
  onClose,
  onSaved,
}: Props) {
  const [error, setError] = useState('')
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<TransactionForm>({
    resolver: zodResolver(transactionSchema),
    defaultValues: {
      description: item?.description || '',
      amount: item ? (item.amount / 100).toFixed(2) : '',
      type: item?.type || 'EXPENSE',
      date: item?.date || today(),
      categoryId: item?.category.id || '',
    },
  })
  const type = watch('type')
  const mutation = useMutation({
    mutationFn: (values: TransactionForm) => {
      const input = {
        ...values,
        amount: Math.round(Number(values.amount) * 100),
      }
      const operation = item ? 'updateTransaction' : 'createTransaction'
      return graphql(
        `mutation(${item ? '$id: ID!, ' : ''}$input: TransactionInput!) { ${operation}(${item ? 'id: $id, ' : ''}input: $input) { ${transactionFields} } }`,
        { input, ...(item ? { id: item.id } : {}) },
        token,
      )
    },
  })

  async function save(values: TransactionForm) {
    try {
      setError('')
      await mutation.mutateAsync(values)
      await onSaved()
    } catch (err) {
      setError((err as Error).message)
    }
  }

  return (
    <Modal
      title={item ? 'Editar transação' : 'Nova transação'}
      subtitle="Registre sua despesa ou receita"
      onClose={onClose}
    >
      <form className="editor-form" onSubmit={handleSubmit(save)} noValidate>
        <div className="type-selector">
          <button
            type="button"
            className={type === 'EXPENSE' ? 'selected expense' : ''}
            onClick={() => setValue('type', 'EXPENSE')}
          >
            <ArrowDownCircle size={16} />
            Despesa
          </button>
          <button
            type="button"
            className={type === 'INCOME' ? 'selected income' : ''}
            onClick={() => setValue('type', 'INCOME')}
          >
            <ArrowUpCircle size={16} />
            Receita
          </button>
        </div>
        <label>
          Descrição
          <input
            {...register('description')}
            maxLength={100}
            placeholder="Ex. Almoço no restaurante"
            data-initial-focus
          />
          {errors.description && (
            <small className="error">{errors.description.message}</small>
          )}
        </label>
        <div className="form-row">
          <label>
            Data
            <input {...register('date')} type="date" />
            {errors.date && (
              <small className="error">{errors.date.message}</small>
            )}
          </label>
          <label>
            Valor
            <input
              {...register('amount')}
              type="number"
              min="0.01"
              max="10000000"
              step="0.01"
              placeholder="R$ 0,00"
            />
            {errors.amount && (
              <small className="error">{errors.amount.message}</small>
            )}
          </label>
        </div>
        <label>
          Categoria
          <select {...register('categoryId')}>
            <option value="" disabled>
              Selecione
            </option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
          {errors.categoryId && (
            <small className="error">{errors.categoryId.message}</small>
          )}
        </label>
        {!categories.length && (
          <p className="hint">
            Crie uma categoria antes de adicionar uma transação.
          </p>
        )}
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <Button
          className="full"
          disabled={mutation.isPending || !categories.length}
        >
          {mutation.isPending ? 'Salvando...' : 'Salvar'}
        </Button>
      </form>
    </Modal>
  )
}
