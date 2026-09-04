import { useQuery } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';
import { api } from '../api/client';

export default function RecipeDetailPage() {
    const { id } = useParams()

    const { data: recipe, isLoading, error } = useQuery({
        queryKey: ['recipes', id],
        queryFn: () => api.recipes.get(Number(id)),
        enabled: !!id,
        retry: false,
    })

    if (isLoading) return <p>Loading...</p>
    if (error || !recipe) return <p>Recipe not found</p>

    return (
        <main>
            <h1>{recipe.title}</h1>
            {recipe.image_url && <img src={recipe.image_url} alt={recipe.title} />}
            {recipe.description && <p>{recipe.description}</p>}
            <p>Servings: {recipe.servings}</p>
            <p>Prep: {recipe.prep_minutes} min | Cook: {recipe.cook_minutes} min</p>
            {recipe.instructions && <p>{recipe.instructions}</p>}
        </main>
    )
}