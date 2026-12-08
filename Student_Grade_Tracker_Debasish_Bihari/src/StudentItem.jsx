import { Component, createRef } from 'react';
import { parseGrade, PASSING_GRADE } from './grade.js';

export default class StudentItem extends Component {
  state = { editing: false, gradeDraft: '', error: '' };

  gradeInput = createRef();
  editButton = createRef();

  componentDidUpdate(_previousProps, previousState) {
    if (previousState.editing === this.state.editing) return;

    if (this.state.editing) {
      this.gradeInput.current?.focus();
      this.gradeInput.current?.select();
    } else {
      this.editButton.current?.focus();
    }
  }

  startEditing = () => {
    this.setState({ editing: true, gradeDraft: String(this.props.student.grade), error: '' });
  };

  closeEditor = () => {
    this.setState({ editing: false, gradeDraft: '', error: '' });
  };

  saveGrade = (event) => {
    event.preventDefault();
    const grade = parseGrade(this.state.gradeDraft);
    if (grade === null) {
      this.setState({ error: 'Enter a grade from 0 to 100.' });
      this.gradeInput.current?.focus();
      return;
    }

    const { student, filtered, onGradeChange, onFocusList } = this.props;
    const editor = event.currentTarget;
    if (filtered && student.passed !== (grade >= PASSING_GRADE) && editor.contains(editor.ownerDocument.activeElement)) {
      onFocusList();
    }
    this.closeEditor();
    onGradeChange(student.id, grade);
  };

  onEditorKeyDown = (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      this.closeEditor();
    }
  };

  moveFocusFrom = (button) => {
    if (button === button.ownerDocument.activeElement) this.props.onFocusList();
  };

  toggleStatus = (event) => {
    if (this.props.filtered) this.moveFocusFrom(event.currentTarget);
    this.props.onToggleStatus(this.props.student.id);
  };

  remove = (event) => {
    this.moveFocusFrom(event.currentTarget);
    this.props.onRemove(this.props.student.id);
  };

  render() {
    const { student, highlighted } = this.props;
    const { editing, gradeDraft, error } = this.state;
    const nextStatus = student.passed ? 'failed' : 'passed';
    const editorId = `edit-student-grade-${student.id}`;

    return (
      <li className="student-row" data-highlighted={highlighted}>
        <h3 className="student-row__name">{student.name}</h3>
        <p className="student-row__grade">
          <span className="students-sr-only">Grade </span>
          <strong>{student.grade}</strong>
          <span className="student-row__grade-scale" aria-hidden="true">/100</span>
        </p>
        <p className="student-row__status">
          <span className="students-sr-only">Status </span>
          <span className={`student-row__badge student-row__badge--${student.passed ? 'passed' : 'failed'}`}>
            {student.passed ? 'Passed' : 'Failed'}
          </span>
        </p>
        <div className="student-row__actions">
          <button
            ref={this.editButton}
            className="student-row__button"
            type="button"
            aria-label={`Edit grade for ${student.name}`}
            disabled={editing}
            onClick={this.startEditing}
          >
            Edit grade
          </button>
          <button
            className="student-row__button"
            type="button"
            aria-label={`Mark ${student.name} as ${nextStatus}`}
            onClick={this.toggleStatus}
          >
            Mark {nextStatus}
          </button>
          <button
            className="student-row__button student-row__button--remove"
            type="button"
            aria-label={`Remove ${student.name}`}
            onClick={this.remove}
          >
            Remove
          </button>
        </div>

        {editing && (
          <form className="student-row__editor" onSubmit={this.saveGrade} onKeyDown={this.onEditorKeyDown} noValidate>
            <label htmlFor={editorId} className="students-sr-only">Grade for {student.name}</label>
            <div className="student-row__editor-controls">
              <input
                id={editorId}
                ref={this.gradeInput}
                value={gradeDraft}
                type="text"
                inputMode="decimal"
                aria-invalid={Boolean(error)}
                aria-describedby={error ? `${editorId}-error` : undefined}
                onChange={(event) => this.setState({ gradeDraft: event.target.value, error: '' })}
              />
              <button className="student-row__button student-row__button--save" type="submit">Save grade</button>
              <button className="student-row__button" type="button" onClick={this.closeEditor}>Cancel</button>
            </div>
            {error && <p className="student-row__error" id={`${editorId}-error`} role="alert">{error}</p>}
          </form>
        )}
      </li>
    );
  }
}
