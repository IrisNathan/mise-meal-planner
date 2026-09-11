import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { DndContext, useDraggable, useDroppable, type DragEndEvent } from '@dnd-kit/core'
import { api, type MealPlanEntry, type Recipe, ApiError } from '../api/client'
import { useRedirectOnUnauthorized } from '../hooks/useRedirectOnUnauthorized'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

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
        <div
            ref={setNodeRef}
            {...listeners}
            {...attributes}
            style={style}
            className="cursor-grab rounded-md border bg-card px-3 py-2 text-sm shadow-xs active:cursor-grabbing"
        >
            {recipe.title}
        </div>
    )
}

function DroppableCell({ date, mealType, children }: { date: string; mealType: string; children: React.ReactNode }) {
    const { setNodeRef, isOver } = useDroppable({
        id: `cell|${date}|${mealType}`,
    })

    return (
        <div
            ref={setNodeRef}
            className={cn('min-h-[60px] rounded-sm border border-dashed p-1', isOver && 'border-primary bg-accent')}
        >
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
        <div className="flex items-center gap-1 rounded-sm bg-muted px-2 py-1 text-sm">
            <span className="truncate">{entry.recipe.title} - serves</span>
            <Input
                type="number"
                value={servings}
                onChange={(e) => setServings(Number(e.target.value))}
                onBlur={handleBlur}
                className="h-6 w-12 px-1"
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

    if (isLoading) return <p className="p-6 text-sm text-muted-foreground">Loading...</p>
    if (error instanceof ApiError && error.status === 404) return <p className="p-6 text-sm text-destructive">Meal plan not found</p>
    if (error) return <p className="p-6 text-sm text-destructive">Something went wrong</p>
    if (!plan) return <p className="p-6 text-sm text-destructive">Meal plan not found</p>

    return (
        <main className="p-6">
            <div className="flex items-center justify-between mb-6">
                <h1 className="text-2xl font-semibold">{plan.name}</h1>
                <Button asChild variant="outline" size="sm">
                    <Link to={`/meal-plans/${plan.id}/shopping-list`}>Shopping List</Link>
                </Button>
            </div>
            <DndContext onDragEnd={handleDragEnd}>
                <div className="flex gap-6">
                    <aside className="w-48 shrink-0">
                        <h2 className="text-sm font-semibold text-muted-foreground mb-2">Recipes</h2>
                        <div className="grid gap-2">
                            {(recipes ?? []).map(recipe => (
                                <DraggableRecipe key={recipe.id} recipe={recipe} />
                            ))}
                        </div>
                    </aside>
                    <table className="w-full border-collapse text-sm">
                        <thead>
                            <tr>
                                <th className="p-2"></th>
                                {dates.map(date => (
                                    <th key={date} className="p-2 text-left font-medium text-muted-foreground">
                                        {date}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {MEAL_TYPES.map(mealType => (
                                <tr key={mealType}>
                                    <td className="p-2 align-top font-medium capitalize text-muted-foreground">{mealType}</td>
                                    {dates.map(date => {
                                        const entries = plan.entries.filter(
                                            e => e.date === date && e.meal_type === mealType
                                        )
                                        return (
                                            <td key={date} className="p-1 align-top">
                                                <DroppableCell date={date} mealType={mealType}>
                                                    <div className="grid gap-1">
                                                        {entries.map(entry => (
                                                            <PlacedEntry key={entry.id} entry={entry} planKey={id ?? ''} />
                                                        ))}
                                                    </div>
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
