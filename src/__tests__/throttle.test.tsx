import { act, renderHook } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import useThrottledBuffer from '../hooks/useThrottledBuffer'

describe('useThrottledBuffer', () => {
	it('limits updates to ~10 per second under burst', () => {
		vi.useFakeTimers()

		const { result } = renderHook(() => useThrottledBuffer<number>(10))
		const [, push] = result.current

		for (let i = 0; i < 100; i++) {
			act(() => {
				push(i)
			})
		}

		let updates = 0
		const observer = setInterval(() => {
			if (result.current[0] !== null) updates++
		}, 100)

		for (let t = 0; t < 1000; t += 100) {
			act(() => {
				vi.advanceTimersByTime(100)
			})
		}

		clearInterval(observer)
		expect(updates).toBeLessThanOrEqual(12)

		vi.useRealTimers()
	})
})
