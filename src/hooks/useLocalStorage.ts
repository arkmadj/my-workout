import { useState, useEffect, type Dispatch, type SetStateAction } from 'react'
import type { LocalStorageData } from '@/types/profile.types'

/** Local storage hook return type */
type UseLocalStorageReturn<T> = [
  LocalStorageData<T>,
  Dispatch<SetStateAction<T>>,
]

/**
 * Custom hook for managing data in localStorage with React state synchronization.
 *
 * @param key - The localStorage key to use
 * @param defaultValue - Optional default value to use if no value exists in localStorage
 * @returns Tuple of [data wrapper with loading state, setter function]
 */
export const useLocalStorage = <T = Record<string, unknown>>(
  key: string,
  defaultValue?: T
): UseLocalStorageReturn<T> => {
  const [value, setValue] = useState<T | undefined>(undefined)

  // Initial fetch from storage
  useEffect((): void => {
    const initValue = localStorage.getItem(key)
    if (initValue) {
      setValue(JSON.parse(initValue) as T)
    } else if (defaultValue !== undefined) {
      setValue(defaultValue)
    } else {
      setValue({} as T)
    }
  }, [key, defaultValue])

  // Persist to storage
  useEffect((): void => {
    // first render, don't override/destroy existing item value
    if (value !== undefined) {
      localStorage.setItem(key, JSON.stringify(value))
    }
  }, [key, value])

  return [
    { isLoading: value === undefined, data: value as T },
    setValue as Dispatch<SetStateAction<T>>,
  ]
}
