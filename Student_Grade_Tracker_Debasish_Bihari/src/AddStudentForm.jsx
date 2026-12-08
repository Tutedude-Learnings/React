import { Component, createRef } from 'react';
import { parseGrade, PASSING_GRADE } from './grade.js';
import './student-form.css';

export default class AddStudentForm extends Component {
  state = { name: '', grade: '', nameError: '', gradeError: '' };
  nameInput = createRef();
  gradeInput = createRef();

  handleChange = (event) => {
    const { name, value } = event.currentTarget;
    this.setState({ [name]: value, [`${name}Error`]: '' });
  };

  handleSubmit = (event) => {
    event.preventDefault();
    const name = this.state.name.trim();
    const grade = parseGrade(this.state.grade);
    const nameError = name ? '' : 'Enter a student name.';
    const gradeError = grade === null ? 'Enter a grade between 0 and 100.' : '';

    if (nameError || gradeError) {
      const invalidInput = nameError ? this.nameInput : this.gradeInput;
      this.setState({ nameError, gradeError }, () => invalidInput.current.focus());
      return;
    }

    this.props.onAdd(name, grade);
    this.setState({ name: '', grade: '', nameError: '', gradeError: '' }, () => {
      this.nameInput.current.focus();
    });
  };

  render() {
    const { name, grade, nameError, gradeError } = this.state;

    return (
      <form className="student-form" aria-labelledby="student-form-heading" onSubmit={this.handleSubmit} noValidate>
        <h2 id="student-form-heading">Add a student</h2>

        <div className="student-form__field">
          <label htmlFor="student-name">Student name</label>
          <input
            className="student-form__input"
            id="student-name"
            name="name"
            type="text"
            autoComplete="off"
            ref={this.nameInput}
            value={name}
            onChange={this.handleChange}
            aria-invalid={nameError ? true : undefined}
            aria-describedby={nameError ? 'student-name-error' : undefined}
            required
          />
          {nameError && <p className="student-form__error" id="student-name-error" role="alert">{nameError}</p>}
        </div>

        <div className="student-form__field">
          <label htmlFor="student-grade">Grade</label>
          <input
            className="student-form__input"
            id="student-grade"
            name="grade"
            type="number"
            min={0}
            max={100}
            step="any"
            ref={this.gradeInput}
            value={grade}
            onChange={this.handleChange}
            aria-invalid={gradeError ? true : undefined}
            aria-describedby={gradeError ? 'student-grade-error student-grade-hint' : 'student-grade-hint'}
            required
          />
          {gradeError && <p className="student-form__error" id="student-grade-error" role="alert">{gradeError}</p>}
          <p className="student-form__hint" id="student-grade-hint">
            0–100 scale. Grades of {PASSING_GRADE} or higher pass.
          </p>
        </div>

        <button className="student-form__submit" type="submit">Add student</button>
      </form>
    );
  }
}
