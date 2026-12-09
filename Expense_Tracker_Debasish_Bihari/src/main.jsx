import { useLayoutEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import ExpenseForm from './components/ExpenseForm.jsx'
import ExpenseList from './components/ExpenseList.jsx'
import Filters from './components/Filters.jsx'
import Summary from './components/Summary.jsx'
import useExpenses from './hooks/useExpenses.js'
import { selectExpenses, summarizeExpenses } from './utils/expenses.js'
import './app.css'

const DEFAULT_FILTERS = {
  query: '',
  category: 'all',
  startDate: '',
  endDate: '',
  sort: 'newest',
}

const monthFormatter = new Intl.DateTimeFormat('en-IN', {
  month: 'long',
  year: 'numeric',
})

function ExpenseTracker() {
  const { expenses, addExpense, updateExpense, removeExpense, toggleMarked, storageError } = useExpenses()
  const [editingId, setEditingId] = useState(null)
  const [filters, setFilters] = useState(DEFAULT_FILTERS)
  const [announcement, setAnnouncement] = useState('')
  const nextFocus = useRef(null)
  const editingExpense = expenses.find((expense) => expense.id === editingId)
  const visibleExpenses = selectExpenses(expenses, filters)
  const summary = summarizeExpenses(expenses)

  useLayoutEffect(() => {
    const target = nextFocus.current
    if (!target) return

    nextFocus.current = null
    const row = target.id && document.querySelector(`[data-expense-id="${CSS.escape(target.id)}"]`)
    const control = row?.querySelector(`[data-action="${target.action}"]`)
    const fallback = document.getElementById(target.field ?? 'expense-search')
    const focus = control || fallback
    focus?.focus()
  })

  function saveExpense(data) {
    if (editingExpense) {
      nextFocus.current = { id: editingExpense.id, action: 'edit' }
      updateExpense(editingExpense.id, data)
      setEditingId(null)
      setAnnouncement(`${data.title} updated.`)
    } else {
      nextFocus.current = { field: 'expense-title-input' }
      addExpense(data)
      setAnnouncement(`${data.title} added.`)
    }
  }

  function startEditing(id) {
    if (id === editingId) {
      document.getElementById('expense-title-input')?.focus()
      return
    }
    nextFocus.current = { field: 'expense-title-input' }
    setEditingId(id)
  }

  function cancelEditing() {
    nextFocus.current = { id: editingId, action: 'edit' }
    setEditingId(null)
  }

  function deleteExpense(id) {
    const index = visibleExpenses.findIndex((expense) => expense.id === id)
    const neighbor = visibleExpenses[index + 1] ?? visibleExpenses[index - 1]
    if (document.activeElement?.dataset.action === 'remove') {
      nextFocus.current = { id: neighbor?.id, action: 'remove' }
    }

    removeExpense(id)
    if (editingId === id) setEditingId(null)
    setAnnouncement(`${visibleExpenses[index].title} deleted.`)
  }

  function markExpense(id) {
    const expense = expenses.find((item) => item.id === id)
    toggleMarked(id)
    setAnnouncement(expense.marked ? `Review mark removed from ${expense.title}.` : `${expense.title} marked for review.`)
  }

  return (
    <main className="tracker">
      <header className="masthead">
        <div className="masthead-mark" aria-hidden="true"><span /></div>
        <h1>Personal Expense Tracker</h1>
        <p className="masthead-owner">Debasish Bihari</p>
      </header>

      <Summary summary={summary} monthLabel={monthFormatter.format(new Date())} />

      {storageError && <p className="storage-notice" role="alert">{storageError}</p>}

      <div className="dashboard">
        <ExpenseForm
          key={editingExpense?.id ?? 'new'}
          expense={editingExpense}
          onSubmit={saveExpense}
          onCancel={cancelEditing}
        />
        <ExpenseList
          expenses={visibleExpenses}
          totalCount={expenses.length}
          editingId={editingId}
          onEdit={startEditing}
          onRemove={deleteExpense}
          onToggleMarked={markExpense}
        >
          <Filters
            filters={filters}
            onChange={(key, value) => setFilters((current) => ({ ...current, [key]: value }))}
            onReset={() => setFilters(DEFAULT_FILTERS)}
          />
        </ExpenseList>
      </div>
      <p className="visually-hidden" role="status">{announcement}</p>
    </main>
  )
}

createRoot(document.getElementById('root')).render(<ExpenseTracker />)
