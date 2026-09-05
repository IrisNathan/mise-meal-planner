import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { api, type Recipe } from '../api/client'
import { useRedirectOnUnauthorized } from '../hooks/useRedirectOnUnauthorized'

export default function RecipePage() {
    const queryClient = useQueryClient()

    const { data: recipes, isLoading, error } = useQuery({
        queryKey: ['recipes'],
        queryFn: api.recipes.list
    })

    useRedirectOnUnauthorized(error)

    const deleteMutation = useMutation({
        mutationFn: (id: number) => api.recipes.delete(id),
        onMutate: async (id: number) => {
            await queryClient.cancelQueries({ queryKey: ['recipes'] })
            const previous = queryClient.getQueryData<Recipe[]>(['recipes'])
            queryClient.setQueryData<Recipe[]>(['recipes'], (old) =>
                (old ?? []).filter((recipe) => recipe.id !== id)
            )
            return { previous }
        },
        onError: (_err, _id, context) => {
            if (context?.previous) {
                queryClient.setQueryData(['recipes'], context.previous)
            }
        },
        onSettled: () => {
            queryClient.invalidateQueries({ queryKey: ['recipes'] })
        },
    })

    if (isLoading) return <p>Loading...</p>
    if (error && !recipes) return <p>Something went wrong</p>

    return (
        <main>
            <h1>Recipes</h1>
            <Link to="/recipes/new">New Recipe</Link>
            {(recipes ?? []).map(recipe => (
                <div key={recipe.id}>
                    <Link to={`/recipes/${recipe.id}`}>{recipe.title}</Link>
                    <button type="button" onClick={() => deleteMutation.mutate(recipe.id)}>
                        Delete
                    </button>
                </div>
            ))}
        </main>
    )
}