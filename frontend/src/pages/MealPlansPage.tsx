import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { api } from '../api/client'
import { useRedirectOnUnauthorized } from '../hooks/useRedirectOnUnauthorized'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export default function MealPlansPage() {
    const queryClient = useQueryClient()
    const [name, setName] = useState('')
    const [startDate, setStartDate] = useState('')
    const [endDate, setEndDate] = useState('')

    const { data: plans, isLoading, error } = useQuery({
        queryKey: ['meal-plans'],
        queryFn: api.mealPlans.list,
    })

    useRedirectOnUnauthorized(error)

    const createMutation = useMutation({
        mutationFn: () => api.mealPlans.create({ name, start_date: startDate, end_date: endDate }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['meal-plans'] })
            setName('')
            setStartDate('')
            setEndDate('')
        },
    })

    if (isLoading) return <p className="p-6 text-sm text-muted-foreground">Loading...</p>
    if (error && !plans) return <p className="p-6 text-sm text-destructive">Something went wrong</p>

    return (
        <main className="mx-auto max-w-5xl p-6">
            <h1 className="text-2xl font-semibold mb-6">Meal Plans</h1>

            <Card className="mb-6">
                <CardHeader>
                    <CardTitle>Create a plan</CardTitle>
                </CardHeader>
                <CardContent>
                    <form
                        onSubmit={(e) => { e.preventDefault(); createMutation.mutate() }}
                        className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end"
                    >
                        <div className="grid gap-2">
                            <Label htmlFor="name">Name</Label>
                            <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="start_date">Start date</Label>
                            <Input id="start_date" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} required />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="end_date">End date</Label>
                            <Input id="end_date" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} required />
                        </div>
                        <Button type="submit" disabled={createMutation.isPending} className="sm:col-span-3 w-fit">
                            Create Plan
                        </Button>
                    </form>
                </CardContent>
            </Card>

            {(plans ?? []).length === 0 ? (
                <p className="text-sm text-muted-foreground">No meal plans yet.</p>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {(plans ?? []).map(plan => (
                        <Card key={plan.id}>
                            <CardHeader>
                                <CardTitle>
                                    <Link to={`/meal-plans/${plan.id}`} className="hover:underline">
                                        {plan.name}
                                    </Link>
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p className="text-sm text-muted-foreground">
                                    {plan.start_date} to {plan.end_date}
                                </p>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}
        </main>
    )
}
