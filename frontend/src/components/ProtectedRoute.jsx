import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function ProtectedRoute({ children }) {
    const { user, loading, authError } = useAuth()

    if (loading) {
        return <p className="loading">Checking session...</p>
    }

    if (authError) {
        return (
            <p className="error" role="alert">
                {authError}
            </p>
        )
    }

    if (!user) {
        return <Navigate to="/login" replace />
    }

    return children
}

export default ProtectedRoute