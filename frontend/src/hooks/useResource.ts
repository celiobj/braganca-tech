import { useEffect, useState } from 'react'
import { getApiErrorMessage } from '../services/api'

export type ResourceState<T> =
  | { status: 'loading' }
  | { status: 'success'; data: T }
  | { status: 'error'; message: string }

export function useResource<T>(
  load: (signal: AbortSignal) => Promise<T>,
): ResourceState<T> {
  const [result, setResult] = useState<{
    load: typeof load
    state: Exclude<ResourceState<T>, { status: 'loading' }>
  } | null>(null)

  useEffect(() => {
    const controller = new AbortController()

    load(controller.signal).then(
      (data) => setResult({ load, state: { status: 'success', data } }),
      (error: unknown) => {
        if (!controller.signal.aborted) {
          setResult({ load, state: { status: 'error', message: getApiErrorMessage(error) } })
        }
      },
    )

    return () => controller.abort()
  }, [load])

  if (!result || result.load !== load) return { status: 'loading' }
  return result.state
}
