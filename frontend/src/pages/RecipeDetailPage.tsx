import { useQuery } from '@tanstack/react-query'
import { Link, useParams } from 'react-router-dom'
import { api, ApiError } from '../api/client'
import { useRedirectOnUnauthorized } from '../hooks/useRedirectOnUnauthorized'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export default function RecipeDetailPage() {
    const { id } = useParams()

    const { data: recipe, isLoading, error } = useQuery({
        queryKey: ['recipes', id],
        queryFn: () => api.recipes.get(Number(id)),
        enabled: !!id,
    })

    useRedirectOnUnauthorized(error)

    if (isLoading) return <p className="p-6 text-sm text-muted-foreground">Loading...</p>
    if (error instanceof ApiError && error.status === 404) return <p className="p-6 text-sm text-destructive">Recipe not found</p>
    if (error) return <p className="p-6 text-sm text-destructive">Something went wrong</p>
    if (!recipe) return <p className="p-6 text-sm text-destructive">Recipe not found</p>

    return (
        <main className="mx-auto max-w-3xl p-6">
            <div className="flex items-start justify-between gap-4 mb-4">
                <h1 className="text-2xl font-semibold">{recipe.title}</h1>
                <Button asChild variant="outline" size="sm">
                    <Link to={`/recipes/${recipe.id}/edit`}>Edit</Link>
                </Button>
            </div>

            {recipe.image_url && (
                <img
                    src={recipe.image_url}
                    alt={recipe.title}
                    className="w-full max-h-80 rounded-lg object-cover mb-4"
                />
            )}

            {recipe.description && (
                <p className="text-muted-foreground mb-4">{recipe.description}</p>
            )}

            <p className="text-sm text-muted-foreground mb-6">
                Serves {recipe.servings} · Prep {recipe.prep_minutes} min · Cook {recipe.cook_minutes} min
            </p>

            {recipe.instructions && (
                <div className="mb-6">
                    <h2 className="text-lg font-semibold mb-2">Instructions</h2>
                    <p className="whitespace-pre-line text-sm">{recipe.instructions}</p>
                </div>
            )}

            {recipe.ingredients.length > 0 && (
                <Card>
                    <CardHeader>
                        <CardTitle>Ingredients</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <ul className="list-disc list-inside space-y-1 text-sm">
                            {recipe.ingredients.map((ri, index) => (
                                <li key={index}>
                                    {ri.quantity} {ri.unit} {ri.ingredient.name}
                                    {ri.notes && ` (${ri.notes})`}
                                </li>
                            ))}
                        </ul>
                    </CardContent>
                </Card>
            )}
        </main>
    )
}
