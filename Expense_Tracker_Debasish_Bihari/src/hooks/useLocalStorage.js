import { useEffect, useState } from 'react'

const restoreValue = value => ({ value, storageError: null })

function readInitialSnapshot(key, createInitialValue, restore) {
  let serialized
  try {
    serialized = window.localStorage.getItem(key)
  } catch {
    return {
      value: createInitialValue(),
      storageError: 'Browser storage is unavailable.',
      dirty: false,
    }
  }

  if (serialized === null) {
    return { value: createInitialValue(), storageError: null, dirty: false }
  }

  try {
    return { ...restore(JSON.parse(serialized)), dirty: false }
  } catch {
    return {
      value: createInitialValue(),
      storageError: 'Saved data could not be read.',
      dirty: false,
    }
  }
}

export default function useLocalStorage(key, createInitialValue, restore = restoreValue) {
  const [snapshot, setSnapshot] = useState(() => readInitialSnapshot(key, createInitialValue, restore))
  const [saveError, setSaveError] = useState(null)

  useEffect(() => {
    // Preserve the existing storage until the user changes the in-memory value.
    if (!snapshot.dirty) return

    try {
      window.localStorage.setItem(key, JSON.stringify(snapshot.value))
      setSaveError(null)
    } catch {
      setSaveError('Changes could not be saved. Keep this page open to retain them.')
    }
  }, [key, snapshot])

  function setValue(update) {
    setSnapshot(current => {
      const next = typeof update === 'function' ? update(current.value) : update
      if (Object.is(next, current.value)) return current
      return { value: next, storageError: null, dirty: true }
    })
  }

  return {
    value: snapshot.value,
    setValue,
    storageError: saveError ?? snapshot.storageError,
  }
}
