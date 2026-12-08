# Student Grade Tracker

A React gradebook for Tutedude’s Class-Based Components assignment. Add students, edit grades, mark a student passed or failed, remove entries, and filter or sort the roster. The app opens with six sample students.

## Live demo

[Open Student Grade Tracker on GitHub Pages](https://tutedude-learnings.github.io/React/student-grade-tracker/)

## Run locally

Use Node.js 20.19+ or 22.12+. Run these commands from this assignment folder.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. Run `npm run build` to create the production files in `dist/`.

## Grades and lifecycle

Grades range from 0 through 100. A grade of 60 or above passes by default. You can override a student’s status manually. Saving a new grade recalculates that status.

`App`, `AddStudentForm`, `StudentList`, and `StudentItem` use React class components. The app loads sample data in `componentDidMount`, handles roster changes in `componentDidUpdate`, and clears the highlight timer in `componentWillUnmount`. Lifecycle messages appear in the browser console. The current roster is held in memory and resets on reload.

## Screenshots

The `screenshots/` folder includes desktop, tablet, and mobile views.
