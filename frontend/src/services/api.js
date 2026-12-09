
import axios from 'axios'

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
    timeout: 10000
})

// Attach the JWT to outgoing requests
api.interceptors.request.use(
    (config) => {
        const token = sessionStorage.getItem('token')

        if (token) {
            config.headers.Authorization = `Bearer ${token}`
        }

        return config
    },
    (error) => Promise.reject(error)
)

// Handle expired or invalid authentication
api.interceptors.response.use(
    (response) => response,

    (error) => {
        const url = error.config?.url

        const isAuthRequest =
            url === '/auth/login' ||
            url === '/auth/register'

        if (
            error.response?.status === 401 &&
            !isAuthRequest
        ) {
            sessionStorage.removeItem('token')

            window.dispatchEvent(
                new Event('auth:expired')
            )
        }

        return Promise.reject(error)
    }
)

export default api
