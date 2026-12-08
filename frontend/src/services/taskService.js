
import axios from 'axios'

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
    timeout: 10000
})

export const getTasks = async () => {
    const response = await api.get('/tasks')
    return response.data
}

export const getTask = async (id) => {
    const response = await api.get(`/tasks/${id}`)
    return response.data
}

export const createTask = async (title) => {
    const response = await api.post('/tasks', {
        title
    })

    return response.data
}

export const updateTask = async (id, updates) => {
    const response = await api.patch(
        `/tasks/${id}`,
        updates
    )

    return response.data
}

export const deleteTask = async (id) => {
    const response = await api.delete(`/tasks/${id}`)
    return response.data
}
