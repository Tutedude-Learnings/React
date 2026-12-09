import useExpenseForm from '../hooks/useExpenseForm.js';
import { CATEGORIES } from '../utils/expenses.js';

function ExpenseField({ name, label, error, children }) {
  const id = `expense-${name}-input`;
  return (
    <div className="expense-field">
      <label htmlFor={id}>{label}</label>
      {children}
      {error && <p className="field-error" id={`${id}-error`} role="alert">{error}</p>}
    </div>
  );
}

export default function ExpenseForm({ expense, onSubmit, onCancel }) {
  const { values, errors, setField, submit } = useExpenseForm({ expense, onSubmit });
  const editing = Boolean(expense);

  function inputProps(name) {
    const id = `expense-${name}-input`;
    return {
      id,
      name,
      value: values[name],
      onChange: (event) => setField(name, event.currentTarget.value),
      'aria-invalid': errors[name] ? true : undefined,
      'aria-describedby': errors[name] ? `${id}-error` : undefined,
    };
  }

  return (
    <section className="panel expense-form-panel">
      <header className="panel-header">
        <h2 id="expense-form-heading">{editing ? 'Edit expense' : 'Add an expense'}</h2>
      </header>
      <form className="expense-form" aria-labelledby="expense-form-heading" onSubmit={submit} noValidate>
        <ExpenseField name="title" label="Expense title" error={errors.title}>
          <input {...inputProps('title')} type="text" placeholder="e.g. Groceries" required />
        </ExpenseField>

        <div className="expense-field-row">
          <ExpenseField name="amount" label="Amount (₹)" error={errors.amount}>
            <input {...inputProps('amount')} type="text" inputMode="decimal" placeholder="0.00" required />
          </ExpenseField>
          <ExpenseField name="date" label="Date" error={errors.date}>
            <input {...inputProps('date')} type="date" required />
          </ExpenseField>
        </div>

        <ExpenseField name="category" label="Category" error={errors.category}>
          <select {...inputProps('category')} required>
            <option value="" disabled>Select a category</option>
            {CATEGORIES.map((category) => <option key={category}>{category}</option>)}
          </select>
        </ExpenseField>

        <div className="form-actions">
          <button className="button button-primary" type="submit">
            {editing ? 'Save changes' : 'Add expense'}
          </button>
          {editing && <button className="button button-secondary" type="button" onClick={onCancel}>Cancel</button>}
        </div>
      </form>
    </section>
  );
}
