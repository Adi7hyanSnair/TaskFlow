
import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function Register() {
    const { register, user, loading } = useAuth()

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: ''
    })

    const [error, setError] = useState('')
    const [busy, setBusy] = useState(false)

    const handleChange = (e) => {
        const { name, value } = e.target

        setFormData((previous) => ({
            ...previous,
            [name]: value
        }))
    }

    const handleSubmit = async (e) => {
        e.preventDefault()

        if (busy) return

        setError('')

        if (
            formData.password !==
            formData.confirmPassword
        ) {
            setError('Passwords do not match')
            return
        }

        if (formData.password.length < 8) {
            setError('Password must have at least 8 characters')
            return
        }

        try {
            setBusy(true)

            await register({
                name: formData.name,
                email: formData.email,
                password: formData.password
            })

        } catch (error) {
            setError(
                error.response?.data?.message ||
                'Registration failed'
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
            <h1>Create account</h1>
            <p>Get started with TaskFlow</p>

            {error && (
                <p className="error" role="alert">
                    {error}
                </p>
            )}

            <form
                className="auth-form"
                onSubmit={handleSubmit}
            >
                <label htmlFor="register-name">Name</label>

                <input
                    id="register-name"
                    type="text"
                    name="name"
                    placeholder="Enter your name"
                    autoComplete="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                />

                <label htmlFor="register-email">Email</label>

                <input
                    id="register-email"
                    type="email"
                    name="email"
                    placeholder="Enter your email"
                    autoComplete="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                />

                <label htmlFor="register-password">
                    Password
                </label>

                <input
                    id="register-password"
                    type="password"
                    name="password"
                    placeholder="Create a password"
                    autoComplete="new-password"
                    value={formData.password}
                    onChange={handleChange}
                    minLength={8}
                    required
                />

                <label htmlFor="confirm-password">
                    Confirm password
                </label>

                <input
                    id="confirm-password"
                    type="password"
                    name="confirmPassword"
                    placeholder="Confirm your password"
                    autoComplete="new-password"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    required
                />

                <button type="submit" disabled={busy}>
                    {busy ? 'Creating account...' : 'Register'}
                </button>
            </form>

            <p>
                Already have an account?{' '}
                <Link to="/login">Login</Link>
            </p>
        </div>
    )
}

export default Register
