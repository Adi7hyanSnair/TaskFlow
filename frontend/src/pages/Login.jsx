
import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function Login() {
    const { login, user, loading } = useAuth()

    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')
    const [busy, setBusy] = useState(false)

    const handleSubmit = async (e) => {
        e.preventDefault()

        if (busy) return

        try {
            setBusy(true)
            setError('')

            await login({
                email,
                password
            })

        } catch (error) {
            setError(
                error.response?.data?.message ||
                'Login failed'
            )

        } finally {
            setBusy(false)
        }
    }

    if (loading) {
        return <p className="loading">Checking session...</p>
    }

    if (user) {
        return <Navigate to="/" replace />
    }

    return (
        <div className="container auth-container">
            <h1>Welcome back</h1>
            <p>Login to your TaskFlow account</p>

            {error && (
                <p className="error" role="alert">
                    {error}
                </p>
            )}

            <form
                className="auth-form"
                onSubmit={handleSubmit}
            >
                <label htmlFor="login-email">
                    Email
                </label>

                <input
                    id="login-email"
                    type="email"
                    placeholder="Enter your email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                />

                <label htmlFor="login-password">
                    Password
                </label>

                <input
                    id="login-password"
                    type="password"
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                />

                <button type="submit" disabled={busy}>
                    {busy ? 'Logging in...' : 'Login'}
                </button>
            </form>

            <p>
                Don't have an account?{' '}
                <Link to="/register">Register</Link>
            </p>
        </div>
    )
}

export default Login
