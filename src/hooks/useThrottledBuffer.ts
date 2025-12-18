import { useCallback, useRef, useState } from 'react'

export default function useThrottledBuffer<T = any>(fps = 10): [T | null, (payload: T) => void] {
  const [state, setState] = useState<T | null>(null)
  const bufferRef = useRef<T | null>(null)
  const tickingRef = useRef(false)
  const intervalMs = 1000 / fps

  const push = useCallback((payload: T) => {
    bufferRef.current = payload
    if (!tickingRef.current) {
      tickingRef.current = true
      setTimeout(() => {
        setState(bufferRef.current)
        bufferRef.current = null
        tickingRef.current = false
      }, intervalMs)
    }
  }, [intervalMs])

  return [state, push]
}
