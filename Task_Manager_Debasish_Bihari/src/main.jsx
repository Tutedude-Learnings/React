import { StrictMode, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import { TaskProvider } from './TaskContext.jsx'
import TaskInput from './TaskInput.jsx'
import TaskList from './TaskList.jsx'
import TaskSummary from './TaskSummary.jsx'
import './app.css'
import './tasks.css'

function App() {
  const newTaskInputRef = useRef(null)

  return (
    <>
      <header className="site-header">
        <div className="shell site-header-inner">
          <div className="app-title">
            <span className="app-mark" aria-hidden="true" />
            <span>Task Manager</span>
          </div>
          <div className="app-owner">
            <span className="owner-name">Debasish Bihari</span>
            <span className="owner-avatar" aria-hidden="true">DB</span>
          </div>
        </div>
      </header>
      <main className="shell workspace">
        <h1>My tasks</h1>
        <div className="workspace-grid">
          <section className="task-panel" aria-label="Manage tasks">
            <TaskInput inputRef={newTaskInputRef} />
            <TaskList newTaskInputRef={newTaskInputRef} />
          </section>
          <TaskSummary />
        </div>
      </main>
    </>
  )
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <TaskProvider>
      <App />
    </TaskProvider>
  </StrictMode>,
)
