import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../api/client'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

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
        <main className="min-h-screen flex items-center justify-center p-4">
            <Card className="w-full max-w-sm">
                <form onSubmit={handleSubmit} className="flex flex-col gap-6">
                    <CardHeader>
                        <CardTitle className="text-center">{mode === 'login' ? 'Login' : 'Sign up'}</CardTitle>
                    </CardHeader>
                    <CardContent className="grid gap-4">
                        {error && <p className="text-sm text-destructive">{error}</p>}
                        <div className="grid gap-2">
                            <Label htmlFor="email">Email</Label>
                            <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
                        </div>
                        <div className="grid gap-2">
                            <div className="flex items-center justify-between">
                                <Label htmlFor="password">Password</Label>
                                {mode === 'login' && (
                                    <Link to="/forgot-password" className="text-sm underline text-muted-foreground">
                                        Forgot password
                                    </Link>
                                )}
                            </div>
                            <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
                        </div>
                    </CardContent>
                    <CardFooter className="flex flex-col gap-2">
                        <Button type="submit" className="w-full">{mode === 'login' ? 'Log in' : 'Sign up'}</Button>
                        <Button type="button" variant="link" onClick={toggleMode}>
                            {mode === 'login' ? 'Need an account? Sign up' : 'Already have an account? Log in'}
                        </Button>
                    </CardFooter>
                </form>
            </Card>
        </main>
    )
}
