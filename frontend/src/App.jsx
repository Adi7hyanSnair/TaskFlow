import './App.css'

function App() {
  return (
    <div className="container">
      <h1>TaskFlow</h1>
      <p>Manage your daily tasks</p>

      <div className="task-input">
        <input type="text" placeholder="Enter a task..." />
        <button>Add Task</button>
      </div>

      <div className="task-list">
        <div className="task">
          <input type="checkbox" />
          <span>Learn React</span>
          <button className="delete">Delete</button>
        </div>

        <div className="task">
          <input type="checkbox" />
          <span>Learn Node.js</span>
          <button className="delete">Delete</button>
        </div>

        <div className="task">
          <input type="checkbox" />
          <span>Learn MongoDB</span>
          <button className="delete">Delete</button>
        </div>
      </div>

      <p>3 tasks remaining</p>
    </div>
  )
}

export default App