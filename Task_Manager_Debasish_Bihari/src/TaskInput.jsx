import { useTasks } from './TaskContext.jsx';
import { TASK_ACTIONS } from './taskReducer.js';

export default function TaskInput({ inputRef }) {
  const { dispatch } = useTasks();

  function addTask(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const input = form.elements.taskTitle;
    const title = input.value.trim();

    if (!title) {
      input.setCustomValidity('Enter a task title.');
      input.reportValidity();
      return;
    }

    dispatch({ type: TASK_ACTIONS.ADD_TASK, id: crypto.randomUUID(), title });
    form.reset();
    input.focus();
  }

  return (
    <form className="task-input" onSubmit={addTask}>
      <label className="task-input__label" htmlFor="new-task-title">New task</label>
      <div className="task-input__controls">
        <input
          ref={inputRef}
          className="task-text-input"
          id="new-task-title"
          name="taskTitle"
          type="text"
          placeholder="What needs to get done?"
          maxLength={120}
          required
          onInput={(event) => event.currentTarget.setCustomValidity('')}
        />
        <button className="task-primary-button" type="submit">
          <svg aria-hidden="true" viewBox="0 0 20 20" fill="none">
            <path d="M10 4v12M4 10h12" />
          </svg>
          Add Task
        </button>
      </div>
    </form>
  );
}
