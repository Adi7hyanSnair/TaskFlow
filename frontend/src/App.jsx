
import { useState } from 'react'
import TaskInput from './components/TaskInput'
import TaskItem from './components/TaskItem'
import './App.css'

function App() {
  const [task, setTask] = useState('')
  const [tasks, setTasks] = useState([])

  const addTask = () => {
    if (task.trim() === '') {
      return
    }

    const newTask = {
      id: crypto.randomUUID(),
      title: task.trim(),
      completed: false
    }

    setTasks([...tasks, newTask])
    setTask('')
  }

  const deleteTask = (id) => {
    setTasks(tasks.filter((item) => item.id !== id))
  }

  const toggleTask = (id) => {
    setTasks(
      tasks.map((item) =>
        item.id === id
          ? { ...item, completed: !item.completed }
          : item
      )
    )
  }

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
      />

      <div className="task-list">
        {tasks.map((item) => (
          <TaskItem
            key={item.id}
            item={item}
            deleteTask={deleteTask}
            toggleTask={toggleTask}
          />
        ))}
      </div>

      {tasks.length === 0 && <p>No tasks available</p>}

      <p>{remainingTasks} tasks remaining</p>
    </div>
  )
}

export default App
