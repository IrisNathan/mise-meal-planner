import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { api } from '../api/client'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export default function ProtectedLayout() {
    const navigate = useNavigate()
    const queryClient = useQueryClient()

    async function handleLogout() {
        await api.auth.logout()
        queryClient.clear()
        navigate('/login')
    }

    return (
        <div className="min-h-screen">
            <header className="flex items-center justify-between border-b px-6 py-4">
                <nav className="flex items-center gap-6">
                    <NavLink to="/recipes" className={({ isActive }) =>
                        cn('text-sm font-medium', isActive ? 'text-foreground' : 'text-muted-foreground hover:text-foreground')
                    }>Recipes</NavLink>
                    <NavLink to="/meal-plans" className={({ isActive }) =>
                        cn('text-sm font-medium', isActive ? 'text-foreground' : 'text-muted-foreground hover:text-foreground')
                    }>Meal Plans</NavLink>
                </nav>
                <Button variant="outline" size="sm" onClick={handleLogout}>Log out</Button>
            </header>
            <Outlet />
        </div>
    )
}
