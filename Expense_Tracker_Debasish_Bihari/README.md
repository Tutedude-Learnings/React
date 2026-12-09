# Personal Expense Tracker

A React assignment by Debasish Bihari. Record, edit, delete, and mark expenses for review. Search by title or category, filter by category or an inclusive date range, and sort by date, amount, or category.

## Live demo

[Open Personal Expense Tracker on GitHub Pages](https://tutedude-learnings.github.io/React/expense-tracker/)

## Run locally

Use Node.js 20.19+ or 22.12+. Run these commands from this assignment folder.

```sh
npm ci
npm run dev
```

Open the local address printed by Vite. Run `npm run build` for a production build and `npm run preview` to serve the build locally.

## How it works

- `useExpenseForm` manages the form and validates the title, a positive INR amount, category, and date. Amounts are stored as integer paise to avoid rounding errors.
- `useExpenses` adds, edits, marks, and deletes records. `useLocalStorage` restores the ledger on load and saves changes in this browser. A new ledger starts with six fictional expenses. Deleting all expenses and reloading keeps the ledger empty.
- The summary shows spending across all expenses and spending in the current calendar month. The ledger footer totals the current filtered results.

## Layout wireframe

```text
Desktop                 Tablet and mobile
Title                   Title
Summary cards           Summary cards
Form | Filters          Form
     | Ledger           Filters
     | Total shown      Ledger
                        Total shown
```

The `screenshots/` folder shows the working app at desktop, tablet, and mobile sizes.
