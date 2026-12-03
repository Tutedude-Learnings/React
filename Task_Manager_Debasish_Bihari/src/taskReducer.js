export const TASK_ACTIONS = {
  ADD_TASK: 'ADD_TASK',
  TOGGLE_TASK: 'TOGGLE_TASK',
  EDIT_TASK: 'EDIT_TASK',
  DELETE_TASK: 'DELETE_TASK',
  CLEAR_TASKS: 'CLEAR_TASKS',
  START_EDIT: 'START_EDIT',
  CANCEL_EDIT: 'CANCEL_EDIT',
};

export const initialTaskState = {
  tasks: [
    { id: 'sample-1', title: 'Connect task actions to the reducer', completed: false },
    { id: 'sample-2', title: 'Review the Context API lesson', completed: true },
    { id: 'sample-3', title: 'Check the mobile layout', completed: false },
    { id: 'sample-4', title: 'Write the assignment README', completed: false },
    { id: 'sample-5', title: 'Sketch the task manager layout', completed: true },
  ],
  editingTaskId: null,
};

function trimTitle(title) {
  return typeof title === 'string' ? title.trim() : '';
}

export function taskReducer(state, action) {
  const { tasks, editingTaskId } = state;
  const { id, type } = action;

  switch (type) {
    case TASK_ACTIONS.ADD_TASK: {
      const title = trimTitle(action.title);
      if (!title || id == null || tasks.some((task) => task.id === id)) return state;

      return { ...state, tasks: [...tasks, { id, title, completed: false }] };
    }
    case TASK_ACTIONS.TOGGLE_TASK:
      return {
        ...state,
        tasks: tasks.map((task) => (
          task.id === id ? { ...task, completed: !task.completed } : task
        )),
      };
    case TASK_ACTIONS.EDIT_TASK: {
      const title = trimTitle(action.title);
      if (!title || !tasks.some((task) => task.id === id)) return state;

      return {
        ...state,
        tasks: tasks.map((task) => (task.id === id ? { ...task, title } : task)),
        editingTaskId: editingTaskId === id ? null : editingTaskId,
      };
    }
    case TASK_ACTIONS.DELETE_TASK:
      return {
        ...state,
        tasks: tasks.filter((task) => task.id !== id),
        editingTaskId: editingTaskId === id ? null : editingTaskId,
      };
    case TASK_ACTIONS.CLEAR_TASKS:
      return { tasks: [], editingTaskId: null };
    case TASK_ACTIONS.START_EDIT:
      return tasks.some((task) => task.id === id) ? { ...state, editingTaskId: id } : state;
    case TASK_ACTIONS.CANCEL_EDIT:
      return { ...state, editingTaskId: null };
    default:
      return state;
  }
}
