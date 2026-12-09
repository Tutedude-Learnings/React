import { CATEGORIES, isExpenseDate, makeSampleExpenses } from '../utils/expenses.js'
import useLocalStorage from './useLocalStorage.js'

const storageKey = 'tutedude-expense-tracker-v1'

function restoreExpenses(saved) {
  if (!Array.isArray(saved)) throw new TypeError('Invalid expense list')

  const ids = new Set()
  const value = []
  for (const record of saved) {
    if (!record || typeof record.id !== 'string' || !record.id.trim() || ids.has(record.id) ||
      typeof record.title !== 'string' || !record.title.trim() ||
      !Number.isSafeInteger(record.amount) || record.amount <= 0 ||
      !CATEGORIES.includes(record.category) || !isExpenseDate(record.date) || typeof record.marked !== 'boolean') {
      continue
    }

    const { id, title, amount, category, date, marked } = record
    ids.add(id)
    value.push({ id, title, amount, category, date, marked })
  }

  return {
    value,
    storageError: value.length === saved.length ? null : 'Some saved expenses could not be read.',
  }
}

export default function useExpenses() {
  const { value: expenses, setValue: setExpenses, storageError } = useLocalStorage(
    storageKey,
    makeSampleExpenses,
    restoreExpenses,
  )

  function addExpense(data) {
    const id = crypto.randomUUID()
    setExpenses(current => [{ ...data, id, marked: false }, ...current])
    return id
  }

  function updateExpense(id, data) {
    setExpenses(current => current.map(record => record.id === id
      ? { ...data, id: record.id, marked: record.marked }
      : record))
  }

  function removeExpense(id) {
    setExpenses(current => current.filter(record => record.id !== id))
  }

  function toggleMarked(id) {
    setExpenses(current => current.map(record => record.id === id
      ? { ...record, marked: !record.marked }
      : record))
  }

  return { expenses, addExpense, updateExpense, removeExpense, toggleMarked, storageError }
}
