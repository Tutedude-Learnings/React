import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Counter from '../components/Counter.jsx'

test('starts at zero', () => {
  render(<Counter />)

  expect(screen.getByRole('heading', { name: 'Counter' })).toBeInTheDocument()
  expect(screen.getByLabelText('Current count')).toHaveTextContent(/^0$/)
})

test('increments the count', async () => {
  const user = userEvent.setup()
  render(<Counter />)

  await user.click(screen.getByRole('button', { name: 'Increment' }))

  expect(screen.getByLabelText('Current count')).toHaveTextContent(/^1$/)
})

test('decrements the count', async () => {
  const user = userEvent.setup()
  render(<Counter />)

  await user.click(screen.getByRole('button', { name: 'Decrement' }))

  expect(screen.getByLabelText('Current count')).toHaveTextContent(/^-1$/)
})
