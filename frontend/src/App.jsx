
import { useState, useEffect } from 'react'

import TaskInput from './components/TaskInput'
import TaskItem from './components/TaskItem'

import {
    getTasks,
    createTask,
    updateTask,
    deleteTask as deleteTaskAPI
} from './services/taskService'

import './App.css'

function App() {
    const [task, setTask] = useState('')
    const [tasks, setTasks] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [busy, setBusy] = useState(false)

    // Fetch tasks when the component mounts
    useEffect(() => {
        let ignore = false

        const fetchTasks = async () => {
            try {
                const data = await getTasks()

                if (!ignore) {
                    setTasks(data)
                }
            } catch (error) {
                if (!ignore) {
                    setError('Failed to retrieve tasks')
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

    // Create a task
    const addTask = async (e) => {
        e.preventDefault()

        if (busy || task.trim() === '') {
            return
        }

        try {
            setBusy(true)
            setError('')

            const newTask = await createTask(
                task.trim()
            )

            setTasks((prevTasks) => [
                newTask,
                ...prevTasks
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

    // Update task completion
    const toggleTask = async (item) => {
        if (busy) {
            return
        }

        try {
            setBusy(true)
            setError('')

            const updatedTask = await updateTask(
                item._id,
                {
                    completed: !item.completed
                }
            )

            setTasks((prevTasks) =>
                prevTasks.map((task) =>
                    task._id === updatedTask._id
                        ? updatedTask
                        : task
                )
            )
        } catch (error) {
            setError(
                error.response?.data?.message ||
                'Failed to update task'
            )
        } finally {
            setBusy(false)
        }
    }

    // Delete a task
    const deleteTask = async (id) => {
        if (busy) {
            return
        }

        try {
            setBusy(true)
            setError('')

            await deleteTaskAPI(id)

            setTasks((prevTasks) =>
                prevTasks.filter(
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

    // Derived state
    const remainingTasks = tasks.filter(
        (item) => !item.completed
    ).length

    return (
        <div className="container">
            <h1>TaskFlow</h1>
            <p>Manage your daily tasks</p>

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

                    {tasks.length === 0 && !error && (
                        <p>No tasks available</p>
                    )}

                    <p>
                        {remainingTasks} tasks remaining
                    </p>
                </>
            )}

            {busy && (
                <p className="loading">
                    Saving changes...
                </p>
            )}
        </div>
    )
}

export default App
