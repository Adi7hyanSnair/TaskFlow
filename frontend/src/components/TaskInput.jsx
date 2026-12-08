function TaskInput({ task, setTask, addTask, busy }) {
    return (
        <form
            className="task-input"
            onSubmit={addTask}
        >
            <input
                type="text"
                placeholder="Enter a task..."
                value={task}
                onChange={(e) => setTask(e.target.value)}
                disabled={busy}
            />

            <button
                type="submit"
                disabled={busy || !task.trim()}
            >
                Add Task
            </button>
        </form>
    )
}

export default TaskInput