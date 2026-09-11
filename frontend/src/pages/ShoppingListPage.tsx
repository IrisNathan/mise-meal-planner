import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { api, type ShoppingListItem, ApiError } from '../api/client'
import { useRedirectOnUnauthorized } from '../hooks/useRedirectOnUnauthorized'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'

export default function ShoppingListPage() {
    const { id } = useParams()
    const [checked, setChecked] = useState<Set<string>>(new Set())

    const { data: items, isLoading, error } = useQuery({
        queryKey: ['meal-plans', id, 'shopping-list'],
        queryFn: () => api.mealPlans.shoppingList(Number(id)),
        enabled: !!id
    })

    useRedirectOnUnauthorized(error)

    function toggle(key: string) {
        setChecked(prev => {
            const next = new Set(prev)
            if (next.has(key)) next.delete(key)
            else next.add(key)
            return next
        })
    }

    if (isLoading) return <p className="p-6 text-sm text-muted-foreground">Loading...</p>
    if (error instanceof ApiError && error.status === 404) return <p className="p-6 text-sm text-destructive">Shopping list not found</p>
    if (error) return <p className="p-6 text-sm text-destructive">Something went wrong</p>
    if (!items) return <p className="p-6 text-sm text-destructive">Shopping list not found</p>

    const grouped = new Map<string, ShoppingListItem[]>()
    for (const item of items) {
        const group = grouped.get(item.ingredient_name) ?? []
        group.push(item)
        grouped.set(item.ingredient_name, group)
    }

    return (
        <main className="mx-auto max-w-xl p-6">
            <h1 className="text-2xl font-semibold mb-6">Shopping List</h1>
            <div className="grid gap-4">
                {[...grouped.entries()].map(([ingredientName, group]) => (
                    <Card key={ingredientName}>
                        <CardHeader>
                            <CardTitle className="text-base capitalize">{ingredientName}</CardTitle>
                        </CardHeader>
                        <CardContent className="grid gap-2">
                            {group.map(item => {
                                const key = `${item.ingredient_name}|${item.unit}`
                                return (
                                    <div key={key} className="flex items-center gap-2">
                                        <Checkbox
                                            id={key}
                                            checked={checked.has(key)}
                                            onCheckedChange={() => toggle(key)}
                                        />
                                        <Label
                                            htmlFor={key}
                                            className={checked.has(key) ? 'line-through text-muted-foreground' : ''}
                                        >
                                            {item.quantity} {item.unit}
                                        </Label>
                                    </div>
                                )
                            })}
                        </CardContent>
                    </Card>
                ))}
            </div>
        </main>
    )
}
