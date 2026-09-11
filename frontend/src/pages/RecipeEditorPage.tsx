import { useEffect } from 'react'
import { useForm, useFieldArray } from 'react-hook-form'
import { useNavigate, useParams } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { api, type RecipeIngredientCreate } from '../api/client'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'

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
        <main className="mx-auto max-w-2xl p-6">
            <h1 className="text-2xl font-semibold mb-6">{isEditMode ? 'Edit Recipe' : 'New Recipe'}</h1>
            <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6">
                <div className="grid gap-2">
                    <Label htmlFor="title">Title</Label>
                    <Input id="title" {...register('title', { required: 'Title is required' })} />
                    {errors.title && <p className="text-sm text-destructive">{errors.title.message}</p>}
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="description">Description</Label>
                    <Input id="description" {...register('description')} />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="instructions">Instructions</Label>
                    <Textarea id="instructions" rows={5} {...register('instructions')} />
                </div>

                <div className="grid grid-cols-3 gap-4">
                    <div className="grid gap-2">
                        <Label htmlFor="servings">Servings</Label>
                        <Input
                            id="servings"
                            type="number"
                            {...register('servings', { required: 'Servings is required', valueAsNumber: true })}
                        />
                        {errors.servings && <p className="text-sm text-destructive">{errors.servings.message}</p>}
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="prep_minutes">Prep minutes</Label>
                        <Input
                            id="prep_minutes"
                            type="number"
                            {...register('prep_minutes', { required: 'Prep time is required', valueAsNumber: true })}
                        />
                        {errors.prep_minutes && <p className="text-sm text-destructive">{errors.prep_minutes.message}</p>}
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="cook_minutes">Cook minutes</Label>
                        <Input
                            id="cook_minutes"
                            type="number"
                            {...register('cook_minutes', { required: 'Cook time is required', valueAsNumber: true })}
                        />
                        {errors.cook_minutes && <p className="text-sm text-destructive">{errors.cook_minutes.message}</p>}
                    </div>
                </div>

                <div className="grid gap-2">
                    {isEditMode && existingRecipe?.image_url && (
                        <div className="flex items-center gap-3">
                            <span className="text-sm text-muted-foreground">Current photo:</span>
                            <img src={existingRecipe.image_url} alt="" className="h-16 w-16 rounded-md object-cover" />
                        </div>
                    )}
                    <Label htmlFor="image">
                        Recipe Photo{isEditMode ? ' (leave blank to keep current)' : ''}
                    </Label>
                    <Input
                        id="image"
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/gif"
                        {...register('imageFile')}
                    />
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>Ingredients</CardTitle>
                    </CardHeader>
                    <CardContent className="grid gap-4">
                        <datalist id="ingredient-options">
                            {(ingredients ?? []).map(ing => <option key={ing.id} value={ing.name} />)}
                        </datalist>
                        {fields.map((field, index) => (
                            <div key={field.id} className="grid gap-1">
                                <div className="flex gap-2">
                                    <Input
                                        list="ingredient-options"
                                        placeholder="Ingredient"
                                        {...register(`ingredients.${index}.ingredientName`, { required: 'Required' })}
                                    />
                                    <Input
                                        type="number"
                                        step="any"
                                        placeholder="Qty"
                                        className="w-24"
                                        {...register(`ingredients.${index}.quantity`, { required: true, valueAsNumber: true })}
                                    />
                                    <Input
                                        placeholder="Unit"
                                        className="w-28"
                                        {...register(`ingredients.${index}.unit`, { required: true })}
                                    />
                                    <Input
                                        placeholder="Notes (optional)"
                                        {...register(`ingredients.${index}.notes`)}
                                    />
                                    <Button type="button" variant="outline" size="sm" onClick={() => remove(index)}>
                                        Remove
                                    </Button>
                                </div>
                                {errors.ingredients?.[index]?.ingredientName && (
                                    <p className="text-sm text-destructive">{errors.ingredients[index]?.ingredientName?.message}</p>
                                )}
                            </div>
                        ))}
                        <Button
                            type="button"
                            variant="outline"
                            className="w-fit"
                            onClick={() => append({ ingredientName: '', quantity: 1, unit: '', notes: '' })}
                        >
                            Add Ingredient
                        </Button>
                    </CardContent>
                </Card>

                <Button type="submit" disabled={isSubmitting}>
                    {isEditMode ? 'Save Changes' : 'Create Recipe'}
                </Button>
            </form>
        </main>
    )
}
