import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import { api, ApiError } from '../api/client';
import { useRedirectOnUnauthorized } from '../hooks/useRedirectOnUnauthorized';

export default function RecipeDetailPage() {
    const { id } = useParams()

    const { data: recipe, isLoading, error } = useQuery({
        queryKey: ['recipes', id],
        queryFn: () => api.recipes.get(Number(id)),
        enabled: !!id,
    })

    useRedirectOnUnauthorized(error)

    if (isLoading) return <p>Loading...</p>
    if (error instanceof ApiError && error.status === 404) return <p>Recipe not found</p>
    if (error) return <p>Something went wrong</p>
    if (!recipe) return <p>Recipe not found</p>

    return (
        <main>
            <h1>{recipe.title}</h1>
            <Link to={`/recipes/${recipe.id}/edit`}>Edit</Link>
            {recipe.image_url && <img src={recipe.image_url} alt={recipe.title} />}
            {recipe.description && <p>{recipe.description}</p>}
            <p>Servings: {recipe.servings}</p>
            <p>Prep: {recipe.prep_minutes} min | Cook: {recipe.cook_minutes} min</p>
            {recipe.instructions && <p>{recipe.instructions}</p>}
            {recipe.ingredients.length > 0 && (
                <>
                    <h2>Ingredients</h2>
                    <ul>
                        {recipe.ingredients.map((ri, index) => (
                            <li key={index}>
                                {ri.quantity} {ri.unit} {ri.ingredient.name}
                                {ri.notes && ` (${ri.notes})`}
                            </li>
                        ))}
                    </ul>
                </>
            )}
        </main>
    )
}