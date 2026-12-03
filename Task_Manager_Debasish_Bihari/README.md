# Task Manager

A React task manager for Tutedude’s React Advanced State Management assignment. The app uses Context to share tasks and `useReducer` to handle adding, editing, completing, deleting, and clearing tasks. The summary updates as the list changes.

## Live demo

[Open Task Manager on GitHub Pages](https://tutedude-learnings.github.io/React/task-manager/)

## Run locally

Use Node.js 20.19+ or 22.12+.

```sh
npm ci
npm run dev
```

Open the local address printed by Vite. The app starts with five sample tasks. Run `npm run build` to build the production files in `dist/`.

## Project source

The provider and reducer are in `src/TaskContext.jsx` and `src/taskReducer.js`. The input, task list, task item, and summary are separate components in `src/`.

## Screenshots

The `screenshots/` folder contains working desktop, tablet, and mobile views.
