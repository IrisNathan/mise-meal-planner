import { useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api/client'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export default function ForgotPasswordPage() {
    const [email, setEmail] = useState('')
    const [message, setMessage] = useState('')

    async function handleSubmit(e: React.SubmitEvent) {
        e.preventDefault()
        const response = await api.auth.forgotPassword({ email })
        setMessage(response.message)
    }

    return (
        <main className="min-h-screen flex items-center justify-center p-4">
            <Card className="w-full max-w-sm">
                {message ? (
                    <CardContent className="grid gap-4 text-center">
                        <p className="text-sm text-muted-foreground">{message}</p>
                        <Link to="/login" className="text-sm underline">Back to login</Link>
                    </CardContent>
                ) : (
                    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
                        <CardHeader>
                            <CardTitle className="text-center">Forgot password</CardTitle>
                        </CardHeader>
                        <CardContent className="grid gap-4">
                            <div className="grid gap-3">
                                <Label htmlFor="email">Email</Label>
                                <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
                            </div>
                        </CardContent>
                        <CardFooter className="flex flex-col gap-2">
                            <Button type="submit" className="w-full">Send reset link</Button>
                            <Link to="/login" className="text-sm underline">Back to login</Link>
                        </CardFooter>
                    </form>
                )}
            </Card>

        </main>
    )
}