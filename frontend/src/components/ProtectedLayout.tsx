import { Link, Outlet, useNavigate } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { api } from '../api/client'

export default function ProtectedLayout() {
    const navigate = useNavigate()
    const queryClient = useQueryClient()

    async function handleLogout() {
        await api.auth.logout()
        queryClient.clear()
        navigate('/login')
    }

    return (
        <div>
            <header style={{ display: 'flex', justifyContent: 'space-between', padding: '1rem' }}>
                <nav>
                    <div>
                        <Link to="/recipes">Recipes</Link>
                    </div>
                    <div>
                        <Link to="/meal-plans">Meal Plans</Link>
                    </div>
                </nav>
                <button type="button" onClick={handleLogout}>Log out</button>
            </header>
            <Outlet />
        </div>
    )
}
