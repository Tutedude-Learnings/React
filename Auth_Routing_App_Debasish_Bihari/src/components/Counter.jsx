import { useId, useState } from 'react'

export default function Counter() {
  const titleId = useId()
  const [count, setCount] = useState(0)

  return (
    <section className="counter" aria-labelledby={titleId}>
      <h2 id={titleId}>Counter</h2>
      <output className="counter__value" aria-label="Current count">{count}</output>
      <div className="counter__actions">
        <button
          className="button button--secondary"
          type="button"
          aria-label="Decrement"
          onClick={() => setCount(current => current - 1)}
        >
          −
        </button>
        <button
          className="button button--secondary"
          type="button"
          aria-label="Increment"
          onClick={() => setCount(current => current + 1)}
        >
          +
        </button>
      </div>
    </section>
  )
}
