import { formatCurrency, formatExpenseDate, summarizeExpenses } from '../utils/expenses.js';

export default function ExpenseList({ expenses, totalCount, onEdit, onRemove, onToggleMarked, editingId, children }) {
  const count = expenses.length;
  const totalShown = summarizeExpenses(expenses).totalAmount;
  const countText = count === totalCount
    ? `${count} ${count === 1 ? 'expense' : 'expenses'}`
    : `${count} of ${totalCount} expenses`;

  return (
    <section className="panel expense-list" aria-labelledby="expense-ledger-heading">
      <header className="panel-header expense-list-header">
        <h2 id="expense-ledger-heading">Expense ledger</h2>
        <p aria-live="polite">{countText}</p>
      </header>
      {children}

      {count ? (
        <ul className="expense-rows" role="list">
          {expenses.map((expense) => (
            <li
              className="expense-row"
              key={expense.id}
              data-expense-id={expense.id}
              data-marked={expense.marked}
              data-editing={expense.id === editingId}
            >
              <div className="expense-title">
                <h3>{expense.title}</h3>
                <span className="expense-category">{expense.category}</span>
              </div>
              <span className="expense-amount">{formatCurrency(expense.amount)}</span>
              <time className="expense-date" dateTime={expense.date}>{formatExpenseDate(expense.date)}</time>
              <div className="expense-actions">
                <button
                  className="expense-action"
                  type="button"
                  data-action="edit"
                  aria-label={`Edit ${expense.title}`}
                  onClick={() => onEdit(expense.id)}
                >
                  Edit
                </button>
                <button
                  className="expense-action"
                  type="button"
                  data-action="mark"
                  aria-label={`Mark ${expense.title} for review`}
                  aria-pressed={expense.marked}
                  onClick={() => onToggleMarked(expense.id)}
                >
                  {expense.marked && <span aria-hidden="true">✓ </span>}
                  Mark
                </button>
                <button
                  className="expense-action"
                  type="button"
                  data-action="remove"
                  aria-label={`Delete ${expense.title}`}
                  onClick={() => onRemove(expense.id)}
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className="expense-empty">
          <h3>{totalCount ? 'No matching expenses' : 'No expenses yet'}</h3>
          <p>{totalCount ? 'Change your search or filters to see other entries.' : 'Use the form to add your first expense.'}</p>
        </div>
      )}

      <footer className="expense-list-footer">
        <span>Total shown</span>
        <strong>{formatCurrency(totalShown)}</strong>
      </footer>
    </section>
  );
}
