import { formatCurrency } from '../utils/expenses.js';

export default function Summary({ summary, monthLabel }) {
  return (
    <dl className="summary-grid" aria-label="Spending summary">
      <div className="summary-card">
        <dt className="summary-label">Total spending</dt>
        <dd className="summary-value">{formatCurrency(summary.totalAmount)}</dd>
        <dd className="summary-detail">All expenses</dd>
      </div>
      <div className="summary-card">
        <dt className="summary-label">This month</dt>
        <dd className="summary-value">{formatCurrency(summary.monthAmount)}</dd>
        <dd className="summary-detail">{monthLabel}</dd>
      </div>
      <div className="summary-card">
        <dt className="summary-label">Marked for review</dt>
        <dd className="summary-value">{summary.markedCount}</dd>
      </div>
    </dl>
  );
}
