import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { DndContext, useDraggable, useDroppable, type DragEndEvent } from '@dnd-kit/core'
import { api, type MealPlanEntry, type Recipe, ApiError } from '../api/client'
import { useRedirectOnUnauthorized } from '../hooks/useRedirectOnUnauthorized'

const MEAL_TYPES = ['breakfast', 'lunch', 'dinner'] as const

function getDatesInRange(start: string, end: string): string[] {
    const dates: string[] = []
    const current = new Date(start)
    const endDate = new Date(end)
    while (current <= endDate) {
        dates.push(current.toISOString().slice(0, 10))
        current.setDate(current.getDate() + 1)
    }
    return dates
}

function DraggableRecipe({ recipe }: { recipe: Recipe }) {
    const { attributes, listeners, setNodeRef, transform } = useDraggable({
        id: `recipe|${recipe.id}`,
    })
    const style = transform
        ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` }
        : undefined

    return (
        <div ref={setNodeRef} {...listeners} {...attributes} style={style}>
            {recipe.title}
        </div>
    )
}

function DroppableCell({ date, mealType, children }: { date: string; mealType: string; children: React.ReactNode }) {
    const { setNodeRef, isOver } = useDroppable({
        id: `cell|${date}|${mealType}`,
    })

    return (
        <div ref={setNodeRef} style={{ border: '1px solid #ccc', minHeight: 60, background: isOver ? '#eef' : undefined }}>
            {children}
        </div>
    )
}

function PlacedEntry({ entry, planKey }: { entry: MealPlanEntry; planKey: string }) {
    const queryClient = useQueryClient()
    const [servings, setServings] = useState(entry.servings_override ?? entry.recipe.servings)

    const updateMutation = useMutation({
        mutationFn: (value: number) =>
            api.mealPlans.entries.update(entry.id, { servings_override: value }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['meal-plans', planKey] })
        },
    })

    function handleBlur() {
        const current = entry.servings_override ?? entry.recipe.servings
        if (servings !== current) {
            updateMutation.mutate(servings)
        }
    }
    return (
        <div>
            {entry.recipe.title} - serves{''}
            <input
                type="number"
                value={servings}
                onChange={(e) => setServings(Number(e.target.value))}
                onBlur={handleBlur}
                style={{ width: '3rem' }}
            />
        </div>
    )
}

export default function MealPlanDetailPage() {
    const { id } = useParams()
    const planId = Number(id)
    const queryClient = useQueryClient()

    const { data: plan, isLoading, error } = useQuery({
        queryKey: ['meal-plans', id],
        queryFn: () => api.mealPlans.get(planId),
        enabled: !!id,
    })

    const { data: recipes } = useQuery({
        queryKey: ['recipes'],
        queryFn: api.recipes.list,
    })

    useRedirectOnUnauthorized(error)

    const createEntryMutation = useMutation({
        mutationFn: (body: { recipe_id: number; date: string; meal_type: string }) =>
            api.mealPlans.entries.create(planId, body),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['meal-plans', id] })
        },
    })

    const dates = useMemo(
        () => (plan ? getDatesInRange(plan.start_date, plan.end_date) : []),
        [plan]
    )

    function handleDragEnd(event: DragEndEvent) {
        const { active, over } = event
        if (!over) return

        const recipeId = Number(String(active.id).split('|')[1])
        const [, date, mealType] = String(over.id).split('|')

        createEntryMutation.mutate({ recipe_id: recipeId, date, meal_type: mealType })
    }

    if (isLoading) return <p>Loading...</p>
    if (error instanceof ApiError && error.status === 404) return <p>Meal plan not found</p>
    if (error) return <p>Something went wrong</p>
    if (!plan) return <p>Meal plan not found</p>

    return (
        <main>
            <h1>{plan.name}</h1>
            <Link to={`/meal-plans/${plan.id}/shopping-list`}>Shopping List</Link>
            <DndContext onDragEnd={handleDragEnd}>
                <div style={{ display: 'flex', gap: '1rem' }}>
                    <aside>
                        <h2>Recipes</h2>
                        {(recipes ?? []).map(recipe => (
                            <DraggableRecipe key={recipe.id} recipe={recipe} />
                        ))}
                    </aside>
                    <table>
                        <thead>
                            <tr>
                                <th></th>
                                {dates.map(date => <th key={date}>{date}</th>)}
                            </tr>
                        </thead>
                        <tbody>
                            {MEAL_TYPES.map(mealType => (
                                <tr key={mealType}>
                                    <td>{mealType}</td>
                                    {dates.map(date => {
                                        const entries = plan.entries.filter(
                                            e => e.date === date && e.meal_type === mealType
                                        )
                                        return (
                                            <td key={date}>
                                                <DroppableCell date={date} mealType={mealType}>
                                                    {entries.map(entry => (
                                                        <PlacedEntry key={entry.id} entry={entry} planKey={id ?? ''} />
                                                    ))}
                                                </DroppableCell>
                                            </td>
                                        )
                                    })}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </DndContext>
        </main>
    )
}
