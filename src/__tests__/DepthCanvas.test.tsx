import { render } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import DepthCanvas from '../components/DepthCanvas/DepthCanvas'

function makeOrders(count: number) {
	return Array.from({ length: count }).map((_, i) => ({
		price: 100 + i,
		amount: (i + 1) * 0.5,
	}))
}

describe('DepthCanvas', () => {
	it('renders without throwing under rapid updates', async () => {
		const spy = vi.spyOn(console, 'error').mockImplementation(() => {})

		const { rerender } = render(
			<div style={{ width: 400, height: 300 }}>
				<DepthCanvas orders={makeOrders(10)} max={50} side={'bids'} />
			</div>
		)

		for (let i = 0; i < 50; i++) {
			rerender(
				<div style={{ width: 400, height: 300 }}>
					<DepthCanvas
						orders={makeOrders(10 + (i % 5))}
						max={50 + (i % 10)}
						side={i % 2 === 0 ? 'bids' : 'asks'}
					/>
				</div>
			)
		}
		expect(spy).not.toHaveBeenCalled()
		spy.mockRestore()
	})

	it('does not crash if canvas drawing throws (fallback keeps UI intact)', () => {
		const spyError = vi.spyOn(console, 'error').mockImplementation(() => {})

		const originalFill = CanvasRenderingContext2D.prototype.fillRect
		let thrown = false
		CanvasRenderingContext2D.prototype.fillRect = function () {
			if (!thrown) {
				thrown = true
				throw new Error('simulated draw failure')
			}
			return originalFill.apply(this, arguments as any)
		}

		const { rerender } = render(
			<div style={{ width: 400, height: 300 }}>
				<DepthCanvas orders={makeOrders(6)} max={30} side={'asks'} />
			</div>
		)

		rerender(
			<div style={{ width: 400, height: 300 }}>
				<DepthCanvas orders={makeOrders(8)} max={40} side={'asks'} />
			</div>
		)

		expect(spyError).toHaveBeenCalled()
		
		CanvasRenderingContext2D.prototype.fillRect = originalFill
		spyError.mockRestore()
	})
})
