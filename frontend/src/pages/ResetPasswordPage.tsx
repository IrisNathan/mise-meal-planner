import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { api, ApiError } from '../api/client'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export default function ResetPasswordPage() {
    const [searchParams] = useSearchParams()
    const token = searchParams.get('token')
    const [newPassword, setNewPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')
    const [error, setError] = useState('')
    const [success, setSuccess] = useState(false)

    async function handleSubmit(e: React.SubmitEvent) {
        e.preventDefault()
        setError('')
        if (newPassword !== confirmPassword) {
            setError('Passwords do not match')
            return
        }
        try {
            await api.auth.resetPassword({ token: token ?? '', new_password: newPassword })
            setSuccess(true)
        } catch (err) {
            setError(err instanceof ApiError && err.status === 400 ? 'This reset link is invalid or has expired' : 'Something went wrong')
        }
    }

    return (
        <main className="min-h-screen flex items-center justify-center p-4">
            <Card className="w-full max-w-sm">
                {!token ? (
                    <CardContent className="grid gap-4 text-center">
                        <p className="text-sm text-destructive">This reset link is missing a token.</p>
                        <Link to="/forgot-password" className="text-sm underline">Request a new link</Link>
                    </CardContent>
                ) : success ? (
                    <CardContent className="grid gap-4 text-center">
                        <p className="text-sm text-muted-foreground">Your password has been reset.</p>
                        <Link to="/login" className="text-sm underline">Log in</Link>
                    </CardContent>
                ) : (
                    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
                        <CardHeader>
                            <CardTitle className="text-center">Reset password</CardTitle>
                        </CardHeader>
                        <CardContent className="grid gap-4">
                            {error && <p className="text-sm text-destructive">{error}</p>}
                            <div className="grid gap-2">
                                <Label htmlFor="new-password">New password</Label>
                                <Input id="new-password" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="confirm-password">Confirm password</Label>
                                <Input id="confirm-password" type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
                            </div>
                        </CardContent>
                        <CardFooter>
                            <Button type="submit" className="w-full">Reset password</Button>
                        </CardFooter>
                    </form>
                )}
            </Card>
        </main>
    )
}