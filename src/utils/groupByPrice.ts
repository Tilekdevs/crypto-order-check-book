export type Order = { price: number; amount: number }

function roundToTick(price: number, tick: number) {
	const factor = Math.round(1 / tick)
	return Math.round(price * factor) / factor
}

export function groupByTick(orders: Order[], tick = 0.01): Order[] {
	const buckets = new Map<number, number>()

	for (const o of orders) {
		const key = roundToTick(o.price, tick)
		buckets.set(key, (buckets.get(key) || 0) + o.amount)
	}

	return Array.from(buckets.entries()).map(([price, amount]) => ({
		price,
		amount,
	}))
}

export function groupAndSort(
	orders: Order[],
	tick = 0.01,
	side: 'bids' | 'asks' = 'bids'
) {
	const grouped = groupByTick(orders, tick)
	if (side === 'bids') {
		return grouped.sort((a, b) => b.price - a.price)
	} else {
		return grouped.sort((a, b) => a.price - b.price)
	}
}
