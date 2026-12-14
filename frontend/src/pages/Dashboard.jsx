
import { useState, useEffect } from 'react'

import TaskInput from '../components/TaskInput'
import TaskItem from '../components/TaskItem'

import {
    getTasks,
    createTask,
    updateTask,
    deleteTask as deleteTaskAPI
} from '../services/taskService'

import { useAuth } from '../context/AuthContext'

function Dashboard() {

    const { user, logout } = useAuth()

    const [task, setTask] = useState('')
    const [tasks, setTasks] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [busy, setBusy] = useState(false)

    // Fetch tasks when the dashboard loads
    useEffect(() => {

        let ignore = false

        const fetchTasks = async () => {
            try {
                setLoading(true)
                setError('')

                const data = await getTasks()

                if (!ignore) {
                    setTasks(data)
                }

            } catch (error) {
                if (!ignore) {
                    setError(
                        error.response?.data?.message ||
                        'Failed to fetch tasks'
                    )
                }

            } finally {
                if (!ignore) {
                    setLoading(false)
                }
            }
        }

        fetchTasks()

        return () => {
            ignore = true
        }

    }, [])

    // Create a new task
    const addTask = async () => {

        if (!task.trim() || busy || loading) {
            return
        }

        try {
            setBusy(true)
            setError('')

            const newTask = await createTask(task.trim())

            setTasks((previousTasks) => [
                newTask,
                ...previousTasks
            ])

            setTask('')

        } catch (error) {
            setError(
                error.response?.data?.message ||
                'Failed to create task'
            )

        } finally {
            setBusy(false)
        }
    }

    // Delete a task
    const deleteTask = async (id) => {

        if (busy || loading) return

        try {
            setBusy(true)
            setError('')

            await deleteTaskAPI(id)

            setTasks((previousTasks) =>
                previousTasks.filter(
                    (item) => item._id !== id
                )
            )

        } catch (error) {
            setError(
                error.response?.data?.message ||
                'Failed to delete task'
            )

        } finally {
            setBusy(false)
        }
    }

    // Complete or uncomplete a task
    
    const toggleTask = async (id) => {

        if (busy || loading) return

        const selectedTask = tasks.find(
            (item) => item._id === id
        )

        if (!selectedTask) return

        try {
            setBusy(true)
            setError('')

            const updatedTask = await updateTask(id, {
                completed: !selectedTask.completed
            })

            setTasks((previousTasks) =>
                previousTasks.map((item) =>
                    item._id === id ? updatedTask : item
                )
            )

        } catch (error) {
            console.error('Update failed:', error)

            setError(
                error.response?.data?.message ||
            '   Failed to update task'
            )

        } finally {
            setBusy(false)
        }
    }


    // Calculate remaining tasks
    const remainingTasks = tasks.filter(
        (item) => !item.completed
    ).length

    return (
        <div className="container">

            <div className="dashboard-header">

                <div>
                    <h1>TaskFlow</h1>
                    <p>Welcome, {user.name}</p>
                </div>

                <button
                    className="logout"
                    onClick={logout}
                    disabled={busy}
                >
                    Logout
                </button>

            </div>

            <TaskInput
                task={task}
                setTask={setTask}
                addTask={addTask}
                busy={busy || loading}
            />

            {error && (
                <p className="error" role="alert">
                    {error}
                </p>
            )}

            {loading ? (

                <p className="loading">
                    Loading tasks...
                </p>

            ) : (

                <>
                    <div className="task-list">

                        {tasks.map((item) => (
                            <TaskItem
                                key={item._id}
                                item={item}
                                deleteTask={deleteTask}
                                toggleTask={toggleTask}
                                busy={busy}
                            />
                        ))}

                    </div>

                    {tasks.length === 0 && (
                        <p>No tasks available</p>
                    )}

                    <p>
                        {remainingTasks} tasks remaining
                    </p>
                </>

            )}

        </div>
    )
}

export default Dashboard
