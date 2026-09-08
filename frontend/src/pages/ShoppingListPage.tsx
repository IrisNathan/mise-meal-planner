import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { api, type ShoppingListItem, ApiError } from '../api/client'
import { useRedirectOnUnauthorized } from '../hooks/useRedirectOnUnauthorized'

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

    if (isLoading) return <p>Loading...</p>
    if (error instanceof ApiError && error.status === 404) return <p>Shopping list not found</p>
    if (error) return <p>Something went wrong</p>
    if (!items) return <p>Shopping list not found</p>

    const grouped = new Map<string, ShoppingListItem[]>()
    for (const item of items) {
        const group = grouped.get(item.ingredient_name) ?? []
        group.push(item)
        grouped.set(item.ingredient_name, group)
    }

    return (
        <main>
            <h1>Shopping List</h1>
            {[...grouped.entries()].map(([ingredientName, group]) => (
                <div key={ingredientName}>
                    <h3>{ingredientName}</h3>
                    {group.map(item => {
                        const key = `${item.ingredient_name}|${item.unit}`
                        return (
                            <label key={key} style={{ display: 'block' }}>
                                <input
                                    type="checkbox"
                                    checked={checked.has(key)}
                                    onChange={() => toggle(key)} />
                                {item.quantity} {item.unit}
                            </label>
                        )
                    })}
                </div>
            ))}
        </main>
    )
}