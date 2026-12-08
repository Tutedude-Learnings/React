import { Component, createRef } from 'react';
import StudentItem from './StudentItem.jsx';
import './students.css';

const emptyNames = {
  all: 'No students yet',
  passed: 'No passed students',
  failed: 'No failed students',
};

export default class StudentList extends Component {
  filterControl = createRef();

  focusList = () => {
    this.filterControl.current?.focus();
  };

  render() {
    const { students, filter, sort, highlightedId, onFilterChange, onSortChange, onGradeChange, onToggleStatus, onRemove } = this.props;

    return (
      <section className="students-panel" aria-labelledby="student-list-heading">
        <header className="students-panel__header">
          <h2 id="student-list-heading">Students</h2>
          <div className="students-panel__controls">
            <label htmlFor="student-filter">Filter</label>
            <select
              id="student-filter"
              ref={this.filterControl}
              value={filter}
              onChange={(event) => onFilterChange(event.target.value)}
            >
              <option value="all">All students</option>
              <option value="passed">Passed</option>
              <option value="failed">Failed</option>
            </select>
            <label htmlFor="student-sort">Sort</label>
            <select id="student-sort" value={sort} onChange={(event) => onSortChange(event.target.value)}>
              <option value="added">Added order</option>
              <option value="high">Highest grade</option>
              <option value="low">Lowest grade</option>
            </select>
          </div>
        </header>

        {students.length > 0 ? (
          <>
            <div className="students-panel__columns" aria-hidden="true">
              <span>Name</span>
              <span>Grade</span>
              <span>Status</span>
              <span>Actions</span>
            </div>
            <ul className="students-panel__list" role="list">
              {students.map((student) => (
                <StudentItem
                  key={student.id}
                  student={student}
                  highlighted={student.id === highlightedId}
                  filtered={filter !== 'all'}
                  onGradeChange={onGradeChange}
                  onToggleStatus={onToggleStatus}
                  onRemove={onRemove}
                  onFocusList={this.focusList}
                />
              ))}
            </ul>
          </>
        ) : (
          <div className="students-panel__empty">
            <h3>{emptyNames[filter]}</h3>
            <p>{filter === 'all' ? 'Use the form to add a student.' : 'Choose All students to see every record.'}</p>
          </div>
        )}
      </section>
    );
  }
}
