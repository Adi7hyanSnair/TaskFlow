function TaskItem ({ item, deleteTask, toggleTask }) {
    return (
        <div className="task">
            <input 
                type="checkbox"
                checked={item.completed}
                onChange={() => toggleTask(item.id)}
            />

            <span className={item.completed ? 'completed' : ''}>
                {item.title}
            </span>

            <button
                className="delete"
                onClick={() => deleteTask(item.id)}>Delete</button>
        </div>
    )
}

export default TaskItem