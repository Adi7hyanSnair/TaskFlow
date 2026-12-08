function TaskItem({
    item,
    deleteTask,
    toggleTask,
    busy
}) {
    return (
        <div className="task">
            <input
                type="checkbox"
                checked={item.completed}
                onChange={() => toggleTask(item)}
                disabled={busy}
            />

            <span
                className={
                    item.completed ? 'completed' : ''
                }
            >
                {item.title}
            </span>

            <button
                className="delete"
                onClick={() => deleteTask(item._id)}
                disabled={busy}
            >
                Delete
            </button>
        </div>
    )
}

export default TaskItem