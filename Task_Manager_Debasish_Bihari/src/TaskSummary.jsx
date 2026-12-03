import { useTasks } from './TaskContext.jsx';

export default function TaskSummary() {
  const { state } = useTasks();
  const total = state.tasks.length;
  const completed = state.tasks.filter((task) => task.completed).length;
  const pending = total - completed;
  const percent = total ? Math.round((completed / total) * 100) : 0;

  return (
    <aside className="task-summary" aria-labelledby="task-summary-heading">
      <h2 id="task-summary-heading">Task summary</h2>

      <div className="task-summary__progress">
        <div className="task-summary__progress-heading">
          <p>Completion</p>
          <strong aria-hidden="true">{percent}%</strong>
        </div>
        <progress aria-label="Task completion" max={total || 1} value={completed} />
      </div>

      <dl className="task-summary__counts">
        <div>
          <dt>Total tasks</dt>
          <dd>{total}</dd>
        </div>
        <div>
          <dt>Completed</dt>
          <dd>{completed}</dd>
        </div>
        <div>
          <dt>Pending</dt>
          <dd>{pending}</dd>
        </div>
      </dl>

      <p className="task-visually-hidden" role="status">
        {completed} of {total} {total === 1 ? 'task' : 'tasks'} complete.
      </p>
    </aside>
  );
}
