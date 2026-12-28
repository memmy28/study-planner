import { useState } from 'react'

const STORAGE_KEY = 'mit-finger-zeichnen'

// Stored in the browser, because it depends on the device and not on the user.
export function useDrawWithFinger() {
  const [drawWithFinger, setDrawWithFinger] = useState(
    () => localStorage.getItem(STORAGE_KEY) === 'true',
  )

  function change(value: boolean) {
    localStorage.setItem(STORAGE_KEY, String(value))
    setDrawWithFinger(value)
  }

  return [drawWithFinger, change] as const
}
