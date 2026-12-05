function TaskInput({ task, setTask, addTask }) {
    return (
        <div className="task-input">
            <input 
                type="text"
                placeholder="Enter a Task..."
                value={task}
                onChange={(e) => setTask(e.target.value)} 
            />

            <button onClick={addTask}>Add Task</button>
        </div>
    )
}

export default TaskInput