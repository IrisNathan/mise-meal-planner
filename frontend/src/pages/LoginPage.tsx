import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../api/client'


export default function LoginPage() {
    const navigate = useNavigate()
    const [mode, setMode] = useState<'login' | 'register'>('login')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')

    async function handleSubmit(e: React.SubmitEvent) {
        e.preventDefault()
        setError('')
        try {
            if (mode === 'register') {
                await api.auth.register({ email, password })
            }
            await api.auth.login({ email, password })
            navigate('/recipes')
        } catch {
            setError(mode === 'login' ? 'Invalid email or password' : 'Could not create account')
        }
    }

    function toggleMode() {
        setMode(mode === 'login' ? 'register' : 'login')
        setError('')
    }

    return (
        <main>
            <h1>{mode === 'login' ? 'Login' : 'Sign up'}</h1>
            {error && <p style={{ color: 'red'}}>{error}</p>}
            <form onSubmit={handleSubmit}>
                <div>
                    <label htmlFor="email">Email</label>
                    <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
                </div>
                <div>
                    <label htmlFor="password">Password</label>
                    <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
                </div>
                <button type="submit">{mode === 'login' ? 'Log in' : 'Sign up'}</button>
            </form>
            <button type="button" onClick={toggleMode}>
                {mode === 'login' ? 'Need an account? Sign up' : 'Already have an account? Log in'}
            </button>
        </main>
    )
}