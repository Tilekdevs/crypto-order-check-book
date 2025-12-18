import { describe, expect, it } from 'vitest'
import { groupAndSort, groupByTick } from '../utils/groupByPrice'

describe('groupByTick', () => {
	it('groups orders by tick size and sums amounts', () => {
		const data = [
			{ price: 1.005, amount: 1 },
			{ price: 1.006, amount: 2 },
			{ price: 1.095, amount: 1 },
		]

		const res = groupByTick(data as any, 0.1)
		expect(res.length).toBe(2)

		const map = new Map(res.map(r => [r.price, r.amount]))
		expect(map.get(1)).toBeCloseTo(3)
	})

	it('sorts bids descending and asks ascending', () => {
		const data = [
			{ price: 1.0, amount: 1 },
			{ price: 2.0, amount: 1 },
			{ price: 1.5, amount: 1 },
		]

		const bids = groupAndSort(data as any, 0.1, 'bids')
		expect(bids[0].price).toBe(2)

		const asks = groupAndSort(data as any, 0.1, 'asks')
		expect(asks[0].price).toBe(1)
	})
})
