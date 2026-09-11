import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { api, type Recipe } from '../api/client'
import { useRedirectOnUnauthorized } from '../hooks/useRedirectOnUnauthorized'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'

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

    if (isLoading) return <p className="p-6 text-sm text-muted-foreground">Loading...</p>
    if (error && !recipes) return <p className="p-6 text-sm text-destructive">Something went wrong</p>

    return (
        <main className="mx-auto max-w-5xl p-6">
            <div className="flex items-center justify-between mb-6">
                <h1 className="text-2xl font-semibold">Recipes</h1>
                <Button asChild>
                    <Link to="/recipes/new">New Recipe</Link>
                </Button>
            </div>
            {(recipes ?? []).length === 0 ? (
                <p className="text-sm text-muted-foreground">No recipes yet. Create your first one to get started.</p>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {(recipes ?? []).map(recipe => (
                        <Card key={recipe.id}>
                            <CardHeader>
                                <CardTitle>
                                    <Link to={`/recipes/${recipe.id}`} className="hover:underline">
                                        {recipe.title}
                                    </Link>
                                </CardTitle>
                                {recipe.description && <CardDescription>{recipe.description}</CardDescription>}
                            </CardHeader>
                            <CardContent>
                                <p className="text-sm text-muted-foreground">
                                    Serves {recipe.servings} · {recipe.prep_minutes + recipe.cook_minutes} min total
                                </p>
                            </CardContent>
                            <CardFooter>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => deleteMutation.mutate(recipe.id)}
                                >
                                    Delete
                                </Button>
                            </CardFooter>
                        </Card>
                    ))}
                </div>
            )}
        </main>
    )
}
