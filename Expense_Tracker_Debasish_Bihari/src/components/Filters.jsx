import { CATEGORIES } from '../utils/expenses.js';

export default function Filters({ filters, onChange, onReset }) {
  const { query, category, startDate, endDate, sort } = filters;
  const reversed = Boolean(startDate && endDate && startDate > endDate);
  const hasChanges = Boolean(query || category !== 'all' || startDate || endDate || sort !== 'newest');
  const dateErrorId = reversed ? 'expense-filter-date-error' : undefined;

  function changeField(event) {
    onChange(event.currentTarget.name, event.currentTarget.value);
  }

  function resetFilters(event) {
    const button = event.currentTarget;
    if (button === button.ownerDocument.activeElement) {
      button.ownerDocument.getElementById('expense-search')?.focus();
    }
    onReset();
  }

  return (
    <section className="filters" aria-label="Filter expenses">
      <div className="filters-main">
        <div className="filter-field">
          <label htmlFor="expense-search">Search</label>
          <input id="expense-search" name="query" type="search" value={query} onChange={changeField} placeholder="Search expenses" />
        </div>
        <div className="filter-field">
          <label htmlFor="expense-category-filter">Category</label>
          <select id="expense-category-filter" name="category" value={category} onChange={changeField}>
            <option value="all">All categories</option>
            {CATEGORIES.map((item) => <option key={item}>{item}</option>)}
          </select>
        </div>
        <div className="filter-field">
          <label htmlFor="expense-sort">Sort by</label>
          <select id="expense-sort" name="sort" value={sort} onChange={changeField}>
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="amount-desc">Highest amount</option>
            <option value="amount-asc">Lowest amount</option>
            <option value="category">Category (A–Z)</option>
          </select>
        </div>
      </div>
      <div className="filters-dates">
        <div className="filter-field">
          <label htmlFor="expense-date-from">From date</label>
          <input
            id="expense-date-from"
            name="startDate"
            type="date"
            value={startDate}
            onChange={changeField}
            aria-invalid={reversed || undefined}
            aria-describedby={dateErrorId}
          />
        </div>
        <div className="filter-field">
          <label htmlFor="expense-date-to">To date</label>
          <input
            id="expense-date-to"
            name="endDate"
            type="date"
            value={endDate}
            onChange={changeField}
            aria-invalid={reversed || undefined}
            aria-describedby={dateErrorId}
          />
        </div>
        <button className="button button-secondary filter-reset" type="button" onClick={resetFilters} disabled={!hasChanges}>
          Reset filters
        </button>
      </div>
      {reversed && (
        <p className="field-error" id={dateErrorId} role="alert">
          The start date must be on or before the end date.
        </p>
      )}
    </section>
  );
}
