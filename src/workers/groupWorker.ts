import { groupAndSort } from '../utils/groupByPrice'

self.onmessage = function (e: MessageEvent) {
	const { bids, asks, tick } = e.data
	const gb = groupAndSort(bids, tick, 'bids')
	const ga = groupAndSort(asks, tick, 'asks')
	;(self as any).postMessage({ bids: gb, asks: ga })
}
