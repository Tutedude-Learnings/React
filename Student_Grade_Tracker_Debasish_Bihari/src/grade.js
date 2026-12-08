export const PASSING_GRADE = 60

export function parseGrade(value) {
  if (typeof value !== 'number' && (typeof value !== 'string' || !value.trim())) return null

  const grade = Number(value)
  return Number.isFinite(grade) && grade >= 0 && grade <= 100 ? grade : null
}
