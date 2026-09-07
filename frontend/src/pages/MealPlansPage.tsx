import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom' 
import { api } from '../api/client'
import { useRedirectOnUnauthorized } from '../hooks/useRedirectOnUnauthorized'

export default function MealPlansPage(){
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

    if (isLoading) return <p>Loading...</p>
    if (error && !plans) return <p>Something went wrong</p>

    return (
        <main>
            <h1>Meal Plans</h1>
            <form onSubmit={(e) => {e.preventDefault(); createMutation.mutate() }}>
                <div>
                    <label htmlFor="name">Name</label>
                    <input id="name" value={name} onChange={(e) => setName(e.target.value)} required />
                </div>
                <div>
                    <label htmlFor="start_date">Start date</label>
                    <input id="start_date" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} required />
                </div>
                <div>
                    <label htmlFor="end_date">End date</label>
                    <input id="end_date" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} required />
                </div>
                <button type="submit" disabled={createMutation.isPending}>Create Plan</button>
            </form>
            {(plans ?? []).map(plan => (
                <div key={plan.id}>
                    <Link to={`/meal-plans/${plan.id}`}>{plan.name}</Link> ({plan.start_date} to {plan.end_date})
                </div>
            ))}
        </main>
    )
}