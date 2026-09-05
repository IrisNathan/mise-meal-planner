import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { api } from '../api/client'
import { useRedirectOnUnauthorized } from '../hooks/useRedirectOnUnauthorized'

export default function RecipePage() {
    const { data: recipes, isLoading, error } = useQuery({
        queryKey: ['recipes'],
        queryFn: api.recipes.list
    })

    useRedirectOnUnauthorized(error)

    if (isLoading) return <p>Loading...</p>
    if (error) return <p>Something went wrong</p>

    return (
        <main>
            <h1>Recipes</h1>
            <Link to="/recipes/new">New Recipe</Link>
            {(recipes ?? []).map(recipe => (
                <div key={recipe.id}>
                    <Link to={`/recipes/${recipe.id}`}>{recipe.title}</Link>
                </div>
            ))}
        </main>
    )
}