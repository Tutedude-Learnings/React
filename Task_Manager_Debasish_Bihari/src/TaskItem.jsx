import { useEffect, useRef } from 'react';
import { useTasks } from './TaskContext.jsx';
import { TASK_ACTIONS } from './taskReducer.js';

export default function TaskItem({ task, newTaskInputRef }) {
  const { state, dispatch } = useTasks();
  const isEditing = state.editingTaskId === task.id;
  const editInput = useRef(null);
  const editButton = useRef(null);
  const restoreFocus = useRef(false);

  useEffect(() => {
    if (isEditing) {
      editInput.current.focus();
      editInput.current.select();
    } else if (restoreFocus.current) {
      editButton.current.focus();
      restoreFocus.current = false;
    }
  }, [isEditing]);

  function saveTask(event) {
    event.preventDefault();
    const input = event.currentTarget.elements.taskTitle;
    const title = input.value.trim();

    if (!title) {
      input.setCustomValidity('Enter a task title.');
      input.reportValidity();
      return;
    }

    restoreFocus.current = true;
    dispatch({ type: TASK_ACTIONS.EDIT_TASK, id: task.id, title });
  }

  function cancelEdit() {
    restoreFocus.current = true;
    dispatch({ type: TASK_ACTIONS.CANCEL_EDIT });
  }

  function handleEditKey(event) {
    if (event.key === 'Escape') {
      event.preventDefault();
      cancelEdit();
    }
  }

  function deleteTask(event) {
    const row = event.currentTarget.closest('li');

    if (row?.contains(row.ownerDocument.activeElement)) {
      const nextCheckbox = row.nextElementSibling?.querySelector('input[type="checkbox"]');
      const previousCheckbox = row.previousElementSibling?.querySelector('input[type="checkbox"]');
      const target = nextCheckbox ?? previousCheckbox ?? newTaskInputRef.current;
      target?.focus();
    }

    dispatch({ type: TASK_ACTIONS.DELETE_TASK, id: task.id });
  }

  const checkbox = (
    <input
      className="task-item__checkbox"
      type="checkbox"
      checked={task.completed}
      aria-label={`Complete task: ${task.title}`}
      onChange={() => dispatch({ type: TASK_ACTIONS.TOGGLE_TASK, id: task.id })}
    />
  );

  return (
    <li className="task-item" data-completed={task.completed}>
      {isEditing ? (
        <div className="task-item__editor">
          {checkbox}
          <form className="task-item__edit-form" onSubmit={saveTask} onKeyDown={handleEditKey}>
            <input
              ref={editInput}
              className="task-text-input"
              name="taskTitle"
              type="text"
              aria-label="Edit task title"
              defaultValue={task.title}
              maxLength={120}
              required
              onInput={(event) => event.currentTarget.setCustomValidity('')}
            />
            <div className="task-item__actions">
              <button className="task-primary-button" type="submit">Save</button>
              <button className="task-text-button" type="button" onClick={cancelEdit}>Cancel</button>
            </div>
          </form>
        </div>
      ) : (
        <>
          <label className="task-item__label">
            {checkbox}
            <span className="task-item__title">{task.title}</span>
          </label>
          <div className="task-item__actions">
            <button
              ref={editButton}
              className="task-text-button"
              type="button"
              aria-label={`Edit task: ${task.title}`}
              onClick={() => dispatch({ type: TASK_ACTIONS.START_EDIT, id: task.id })}
            >
              Edit
            </button>
            <button
              className="task-text-button task-text-button--danger"
              type="button"
              aria-label={`Delete task: ${task.title}`}
              onClick={deleteTask}
            >
              Delete
            </button>
          </div>
        </>
      )}
    </li>
  );
}
