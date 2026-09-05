import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { api, type RecipeCreate } from '../api/client'

export default function RecipeEditorPage() {
    const navigate = useNavigate()
    const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<RecipeCreate>()

    async function onSubmit(data: RecipeCreate) {
        const recipe = await api.recipes.create(data)
        navigate(`/recipes/${recipe.id}`)
    }

    return (
        <main>
            <h1>New Recipe</h1>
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
                <button type="submit" disabled={isSubmitting}>Create Recipe</button>
            </form>
        </main>
    )
}
