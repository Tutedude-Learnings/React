import TaskItem from './TaskItem.jsx';
import { useTasks } from './TaskContext.jsx';
import { TASK_ACTIONS } from './taskReducer.js';

export default function TaskList({ newTaskInputRef }) {
  const { state, dispatch } = useTasks();
  const { tasks } = state;

  function clearTasks() {
    newTaskInputRef.current?.focus();
    dispatch({ type: TASK_ACTIONS.CLEAR_TASKS });
  }

  return (
    <section className="task-list" aria-labelledby="task-list-heading">
      <div className="task-list__heading">
        <h2 id="task-list-heading">Tasks</h2>
        <button
          className="task-text-button task-text-button--danger"
          type="button"
          aria-label="Clear all tasks"
          disabled={tasks.length === 0}
          onClick={clearTasks}
        >
          Clear all
        </button>
      </div>

      {tasks.length ? (
        <ul className="task-list__items" role="list">
          {tasks.map((task) => (
            <TaskItem key={task.id} task={task} newTaskInputRef={newTaskInputRef} />
          ))}
        </ul>
      ) : (
        <div className="task-list__empty">
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
            <rect x="4" y="5" width="16" height="15" rx="3" />
            <path d="M8.5 5a1.5 1.5 0 0 1 1.5-1.5h4A1.5 1.5 0 0 1 15.5 5v1H8.5V5Zm0 8 2.2 2.2 4.8-4.7" />
          </svg>
          <div>
            <p><strong>No tasks yet</strong></p>
            <p>Add a task above to get started.</p>
          </div>
        </div>
      )}
    </section>
  );
}
