import { useEffect } from 'react'
import { useForm, useFieldArray } from 'react-hook-form'
import { useNavigate, useParams } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { api, type RecipeIngredientCreate } from '../api/client'

type IngredientRow = {
    ingredientName: string
    quantity: number
    unit: string
    notes?: string
}

type RecipeFormValues = {
    title: string
    description?: string
    instructions?: string
    servings: number
    prep_minutes: number
    cook_minutes: number
    imageFile?: FileList
    ingredients: IngredientRow[]
}

export default function RecipeEditorPage() {
    const { id } = useParams()
    const isEditMode = !!id
    const navigate = useNavigate()
    const queryClient = useQueryClient()

    const { data: ingredients } = useQuery({
        queryKey: ['ingredients'],
        queryFn: api.ingredients.list,
    })

    const { data: existingRecipe } = useQuery({
        queryKey: ['recipes', id],
        queryFn: () => api.recipes.get(Number(id)),
        enabled: isEditMode,
    })

    const { register, control, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<RecipeFormValues>({
        defaultValues: { ingredients: [] },
    })

    const { fields, append, remove } = useFieldArray({ control, name: 'ingredients' })

    useEffect(() => {
        if (existingRecipe) {
            reset({
                title: existingRecipe.title,
                description: existingRecipe.description ?? undefined,
                instructions: existingRecipe.instructions ?? undefined,
                servings: existingRecipe.servings,
                prep_minutes: existingRecipe.prep_minutes,
                cook_minutes: existingRecipe.cook_minutes,
                ingredients: existingRecipe.ingredients.map(ri => ({
                    ingredientName: ri.ingredient.name,
                    quantity: ri.quantity,
                    unit: ri.unit,
                    notes: ri.notes ?? undefined,
                })),
            })
        }
    }, [existingRecipe, reset])

    async function onSubmit(data: RecipeFormValues) {
        const resolved = new Map<string, number>()
        for (const ing of ingredients ?? []) {
            resolved.set(ing.name.toLowerCase(), ing.id)
        }

        let createdNewIngredient = false
        const resolvedIngredients: RecipeIngredientCreate[] = []
        for (const row of data.ingredients) {
            const key = row.ingredientName.trim().toLowerCase()
            let ingredientId = resolved.get(key)
            if (ingredientId === undefined) {
                const created = await api.ingredients.create({ name: row.ingredientName.trim() })
                ingredientId = created.id
                resolved.set(key, ingredientId)
                createdNewIngredient = true
            }
            resolvedIngredients.push({
                ingredient_id: ingredientId,
                quantity: row.quantity,
                unit: row.unit,
                notes: row.notes || null,
            })
        }

        if (createdNewIngredient) {
            await queryClient.invalidateQueries({ queryKey: ['ingredients'] })
        }

        let imageUrl: string | null = existingRecipe?.image_url ?? null
        const imageFile = data.imageFile?.[0]
        if (imageFile) {
            const uploaded = await api.uploads.image(imageFile)
            imageUrl = uploaded.image_url
        }

        const payload = {
            title: data.title,
            description: data.description,
            image_url: imageUrl,
            instructions: data.instructions,
            servings: data.servings,
            prep_minutes: data.prep_minutes,
            cook_minutes: data.cook_minutes,
            ingredients: resolvedIngredients,
        }

        const recipe = isEditMode
            ? await api.recipes.update(Number(id), payload)
            : await api.recipes.create(payload)

        navigate(`/recipes/${recipe.id}`)
    }

    return (
        <main>
            <h1>{isEditMode ? 'Edit Recipe' : 'New Recipe'}</h1>
            <form onSubmit={handleSubmit(onSubmit)}>
                <div>
                    <label htmlFor="title">Title</label>
                    <input id="title" {...register('title', { required: 'Title is required' })} />
                    {errors.title && <p style={{ color: 'red' }}>{errors.title.message}</p>}
                </div>
                <div>
                    <label htmlFor="description">Description</label>
                    <input id="description" {...register('description')} />
                </div>
                <div>
                    <label htmlFor="instructions">Instructions</label>
                    <textarea id="instructions" {...register('instructions')} />
                </div>
                <div>
                    <label htmlFor="servings">Servings</label>
                    <input
                        id="servings"
                        type="number"
                        {...register('servings', { required: 'Servings is required', valueAsNumber: true })}
                    />
                    {errors.servings && <p style={{ color: 'red' }}>{errors.servings.message}</p>}
                </div>
                <div>
                    <label htmlFor="prep_minutes">Prep minutes</label>
                    <input
                        id="prep_minutes"
                        type="number"
                        {...register('prep_minutes', { required: 'Prep time is required', valueAsNumber: true })}
                    />
                    {errors.prep_minutes && <p style={{ color: 'red' }}>{errors.prep_minutes.message}</p>}
                </div>
                <div>
                    <label htmlFor="cook_minutes">Cook minutes</label>
                    <input
                        id="cook_minutes"
                        type="number"
                        {...register('cook_minutes', { required: 'Cook time is required', valueAsNumber: true })}
                    />
                    {errors.cook_minutes && <p style={{ color: 'red' }}>{errors.cook_minutes.message}</p>}
                </div>
                <div>
                    {isEditMode && existingRecipe?.image_url && (
                        <p>
                            Current photo:{' '}
                            <img src={existingRecipe.image_url} alt="" style={{ maxWidth: 150 }} />
                        </p>
                    )}
                    <label htmlFor="image">
                        Recipe Photo{isEditMode ? ' (leave blank to keep current)' : ''}
                    </label>
                    <input
                        id="image"
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/gif"
                        {...register('imageFile')}
                    />
                </div>

                <h2>Ingredients</h2>
                <datalist id="ingredient-options">
                    {(ingredients ?? []).map(ing => <option key={ing.id} value={ing.name} />)}
                </datalist>
                {fields.map((field, index) => (
                    <div key={field.id}>
                        <input
                            list="ingredient-options"
                            placeholder="Ingredient"
                            {...register(`ingredients.${index}.ingredientName`, { required: 'Required' })}
                        />
                        <input
                            type="number"
                            step="any"
                            placeholder="Qty"
                            {...register(`ingredients.${index}.quantity`, { required: true, valueAsNumber: true })}
                        />
                        <input
                            placeholder="Unit"
                            {...register(`ingredients.${index}.unit`, { required: true })}
                        />
                        <input
                            placeholder="Notes (optional)"
                            {...register(`ingredients.${index}.notes`)}
                        />
                        <button type="button" onClick={() => remove(index)}>Remove</button>
                        {errors.ingredients?.[index]?.ingredientName && (
                            <p style={{ color: 'red' }}>{errors.ingredients[index]?.ingredientName?.message}</p>
                        )}
                    </div>
                ))}
                <button
                    type="button"
                    onClick={() => append({ ingredientName: '', quantity: 1, unit: '', notes: '' })}
                >
                    Add Ingredient
                </button>

                <div>
                    <button type="submit" disabled={isSubmitting}>
                        {isEditMode ? 'Save Changes' : 'Create Recipe'}
                    </button>
                </div>
            </form>
        </main>
    )
}
