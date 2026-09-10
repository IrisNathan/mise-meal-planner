import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import ProtectedLayout from './ProtectedLayout'

function renderProtectedLayout() {
    const queryClient = new QueryClient()
    return render(
        <QueryClientProvider client={queryClient}>
            <MemoryRouter>
                <ProtectedLayout />
            </MemoryRouter>
        </QueryClientProvider>
    )
}

describe('ProtectedLayout', () => {
    it('renders navigation links', () => {
        renderProtectedLayout()
        expect(screen.getByRole('link', {
            name: 'Recipes'
        })).toBeInTheDocument()
        expect(screen.getByRole('link', {
            name: 'Meal Plans'
        })).toBeInTheDocument()
    })
    it('renders a logout button', () => {
        renderProtectedLayout()
        expect(screen.getByRole('button', {
            name: 'Log out'
        })).toBeInTheDocument()
    })
})