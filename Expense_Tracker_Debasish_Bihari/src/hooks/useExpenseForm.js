import { useState } from 'react'
import { CATEGORIES, formatAmountInput, getLocalDate, isExpenseDate, parseExpenseAmount } from '../utils/expenses.js'

function initialValues(expense) {
  if (!expense) return { title: '', amount: '', category: '', date: getLocalDate() }
  return {
    title: expense.title,
    amount: formatAmountInput(expense.amount),
    category: expense.category,
    date: expense.date,
  }
}

export default function useExpenseForm({ expense, onSubmit }) {
  const [values, setValues] = useState(() => initialValues(expense))
  const [errors, setErrors] = useState({})

  function setField(name, value) {
    setValues(current => ({ ...current, [name]: value }))
    setErrors(current => {
      if (!current[name]) return current
      const next = { ...current }
      delete next[name]
      return next
    })
  }

  function submit(event) {
    event.preventDefault()

    const title = values.title.trim()
    const amount = parseExpenseAmount(values.amount)
    const { category, date } = values
    const validationErrors = {}

    if (!title) validationErrors.title = 'Enter an expense title.'
    if (amount === null) validationErrors.amount = 'Enter a positive amount with up to two decimal places.'
    if (!CATEGORIES.includes(category)) validationErrors.category = 'Choose a category.'
    if (!isExpenseDate(date)) validationErrors.date = 'Enter a valid date.'

    setErrors(validationErrors)
    const firstInvalid = Object.keys(validationErrors)[0]
    if (firstInvalid) {
      event.currentTarget.elements.namedItem(firstInvalid)?.focus()
      return
    }

    onSubmit({ title, amount, category, date })
    if (!expense) setValues(initialValues())
  }

  return { values, errors, setField, submit }
}
