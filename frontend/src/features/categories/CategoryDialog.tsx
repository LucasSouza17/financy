import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { z } from 'zod'
import { graphql, categoryFields } from '../../api'
import type { Category } from '../../api'
import { Modal } from '../../components/Modal'
import { Button } from '../../components/ui/button'
import { categoryIcons, colors } from '../../lib/categories'
import { iconAssets } from '../../lib/iconAssets'

const categorySchema = z.object({
  name: z.string().trim().min(1, 'Informe o título.').max(60),
  description: z.string().trim().max(160),
  icon: z.string().min(1),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/),
})
type CategoryForm = z.infer<typeof categorySchema>
interface Props {
  item?: Category
  token: string
  onClose: () => void
  onSaved: () => Promise<void>
}

export function CategoryDialog({ item, token, onClose, onSaved }: Props) {
  const [error, setError] = useState('')
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<CategoryForm>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: item?.name || '',
      description: item?.description || '',
      icon: item?.icon || 'briefcase-business',
      color: item?.color || colors[0],
    },
  })
  const icon = watch('icon')
  const color = watch('color')
  const mutation = useMutation({
    mutationFn: (input: CategoryForm) => {
      const operation = item ? 'updateCategory' : 'createCategory'
      return graphql(
        `mutation(${item ? '$id: ID!, ' : ''}$input: CategoryInput!) { ${operation}(${item ? 'id: $id, ' : ''}input: $input) { ${categoryFields} } }`,
        { input, ...(item ? { id: item.id } : {}) },
        token,
      )
    },
  })

  async function save(input: CategoryForm) {
    try {
      setError('')
      await mutation.mutateAsync(input)
      await onSaved()
    } catch (err) {
      setError((err as Error).message)
    }
  }

  return (
    <Modal
      title={item ? 'Editar categoria' : 'Nova categoria'}
      subtitle="Organize suas transações com categorias"
      onClose={onClose}
    >
      <form className="editor-form" onSubmit={handleSubmit(save)} noValidate>
        <label>
          Título
          <input
            {...register('name')}
            maxLength={60}
            placeholder="Ex. Alimentação"
            data-initial-focus
          />
          {errors.name && (
            <small className="error">{errors.name.message}</small>
          )}
        </label>
        <label>
          Descrição
          <input
            {...register('description')}
            maxLength={160}
            placeholder="Descrição da categoria"
          />
          <small>Opcional</small>
        </label>
        <fieldset>
          <legend>Ícone</legend>
          <div className="icon-grid">
            {Object.keys(categoryIcons)
              .filter((name) => name !== 'tag')
              .map((name) => (
                <button
                  key={name}
                  type="button"
                  className={`icon-choice ${icon === name ? 'selected' : ''}`}
                  aria-label={name}
                  aria-pressed={icon === name}
                  onClick={() => setValue('icon', name)}
                >
                  <img src={iconAssets[name]} alt="" />
                </button>
              ))}
          </div>
        </fieldset>
        <fieldset>
          <legend>Cor</legend>
          <div className="color-grid">
            {colors.map((value) => (
              <button
                key={value}
                type="button"
                className={`color-choice ${color === value ? 'selected' : ''}`}
                aria-label={`Cor ${value}`}
                aria-pressed={color === value}
                onClick={() => setValue('color', value)}
              >
                <span style={{ backgroundColor: value }} />
              </button>
            ))}
          </div>
        </fieldset>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <Button className="full" disabled={mutation.isPending}>
          {mutation.isPending ? 'Salvando...' : 'Salvar'}
        </Button>
      </form>
    </Modal>
  )
}
