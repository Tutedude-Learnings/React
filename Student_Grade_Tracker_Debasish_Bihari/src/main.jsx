import { Component } from 'react'
import { createRoot } from 'react-dom/client'
import AddStudentForm from './AddStudentForm.jsx'
import StudentList from './StudentList.jsx'
import { parseGrade, PASSING_GRADE } from './grade.js'
import './app.css'

const samples = [
  ['Maya Chen', 94],
  ['Noah Williams', 72],
  ['Asha Patel', 88],
  ['Liam Brooks', 54],
  ['Sofia Rivera', 81],
  ['Ethan Park', 48],
]

class ClassSummary extends Component {
  render() {
    const { students } = this.props
    const passed = students.filter((student) => student.passed).length

    return (
      <dl className="class-summary" aria-label="Class summary">
        <div className="class-summary-card">
          <dt>Total students</dt>
          <dd>{students.length}</dd>
        </div>
        <div className="class-summary-card class-summary-card--passed">
          <dt>Passed</dt>
          <dd>{passed}</dd>
        </div>
        <div className="class-summary-card class-summary-card--failed">
          <dt>Failed</dt>
          <dd>{students.length - passed}</dd>
        </div>
      </dl>
    )
  }
}

class App extends Component {
  constructor(props) {
    super(props)
    this.state = { students: [], filter: 'all', sort: 'added', highlightedId: null, announcement: '' }
    this.nextId = samples.length + 1
    this.highlightTimer = null
  }

  componentDidMount() {
    console.info('[Grade Tracker] Mounted and loaded sample students')
    this.setState({
      students: samples.map(([name, grade], index) => ({
        id: index + 1,
        name,
        grade,
        passed: grade >= PASSING_GRADE,
      })),
    })
  }

  componentDidUpdate(_previousProps, previousState) {
    if (previousState.students === this.state.students) return

    console.info('[Grade Tracker] Student records updated')
    clearTimeout(this.highlightTimer)
    if (this.state.highlightedId !== null) {
      this.highlightTimer = setTimeout(() => this.setState({ highlightedId: null }), 1800)
    }
  }

  componentWillUnmount() {
    clearTimeout(this.highlightTimer)
    console.info('[Grade Tracker] Unmounted and cleared the highlight timer')
  }

  addStudent = (name, gradeValue) => {
    const grade = parseGrade(gradeValue)
    const studentName = name.trim()
    if (!studentName || grade === null) return

    const id = this.nextId++
    const student = { id, name: studentName, grade, passed: grade >= PASSING_GRADE }
    this.setState((state) => ({
      students: [...state.students, student],
      highlightedId: id,
      announcement: `${studentName} added.`,
    }))
  }

  updateGrade = (id, gradeValue) => {
    const grade = parseGrade(gradeValue)
    if (grade === null) return

    this.setState((state) => ({
      students: state.students.map((student) => student.id === id
        ? { ...student, grade, passed: grade >= PASSING_GRADE }
        : student),
      highlightedId: id,
      announcement: 'Grade updated.',
    }))
  }

  toggleStatus = (id) => {
    this.setState((state) => ({
      students: state.students.map((student) => student.id === id
        ? { ...student, passed: !student.passed }
        : student),
      highlightedId: id,
      announcement: 'Student status updated.',
    }))
  }

  removeStudent = (id) => {
    this.setState((state) => ({
      students: state.students.filter((student) => student.id !== id),
      highlightedId: null,
      announcement: 'Student removed.',
    }))
  }

  render() {
    const { students, filter, sort, highlightedId, announcement } = this.state
    const visibleStudents = students.filter((student) => filter === 'all' || student.passed === (filter === 'passed'))
    if (sort !== 'added') visibleStudents.sort((a, b) => sort === 'high' ? b.grade - a.grade : a.grade - b.grade)

    return (
      <main className="gradebook">
        <header className="gradebook-header">
          <div className="gradebook-title">
            <span className="gradebook-mark" aria-hidden="true"><span /></span>
            <h1>Student Grade Tracker</h1>
          </div>
          <p className="gradebook-owner">Debasish Bihari</p>
        </header>

        <ClassSummary students={students} />

        <div className="gradebook-layout">
          <div className="gradebook-form"><AddStudentForm onAdd={this.addStudent} /></div>
          <div className="gradebook-list">
            <StudentList
              students={visibleStudents}
              filter={filter}
              sort={sort}
              highlightedId={highlightedId}
              onFilterChange={(value) => this.setState({ filter: value })}
              onSortChange={(value) => this.setState({ sort: value })}
              onGradeChange={this.updateGrade}
              onToggleStatus={this.toggleStatus}
              onRemove={this.removeStudent}
            />
          </div>
        </div>
        <p className="gradebook-announcement" role="status">{announcement}</p>
      </main>
    )
  }
}

createRoot(document.getElementById('root')).render(<App />)
