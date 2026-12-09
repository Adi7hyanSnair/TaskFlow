
import {
    createContext,
    useContext,
    useEffect,
    useState
} from 'react'

import {
    registerUser,
    loginUser,
    getCurrentUser
} from '../services/authService'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(true)
    const [authError, setAuthError] = useState('')

    useEffect(() => {
        let ignore = false

        const handleExpired = () => {
            setUser(null)
        }

        window.addEventListener(
            'auth:expired',
            handleExpired
        )

        const initializeAuth = async () => {
            const token = sessionStorage.getItem('token')

            if (!token) {
                setLoading(false)
                return
            }

            try {
                const data = await getCurrentUser()

                if (!ignore) {
                    setUser(data)
                }

            } catch (error) {
                if (!ignore) {
                    if (error.response?.status === 401) {
                        sessionStorage.removeItem('token')
                    } else {
                        setAuthError(
                            'Unable to verify session. Refresh to retry.'
                        )
                    }

                    setUser(null)
                }

            } finally {
                if (!ignore) {
                    setLoading(false)
                }
            }
        }

        initializeAuth()

        return () => {
            ignore = true

            window.removeEventListener(
                'auth:expired',
                handleExpired
            )
        }
    }, [])

    const saveSession = (data) => {
        const { token, ...userData } = data

        sessionStorage.setItem('token', token)

        setAuthError('')
        setUser(userData)
    }

    const login = async (credentials) => {
        const data = await loginUser(credentials)

        saveSession(data)
    }

    const register = async (userData) => {
        const data = await registerUser(userData)

        saveSession(data)
    }

    const logout = () => {
        sessionStorage.removeItem('token')

        setAuthError('')
        setUser(null)
    }

    return (
        <AuthContext.Provider
            value={{
                user,
                loading,
                authError,
                login,
                register,
                logout
            }}
        >
            {children}
        </AuthContext.Provider>
    )
}

export function useAuth() {
    const context = useContext(AuthContext)

    if (!context) {
        throw new Error(
            'useAuth must be used inside AuthProvider'
        )
    }

    return context
}
