import { useEffect, useMemo, useRef, useState } from 'react'
import useThrottledBuffer from '../../hooks/useThrottledBuffer'
import { startSocket, stopSocket } from '../../services/socket'
import { groupAndSort, Order as GroupOrder } from '../../utils/groupByPrice'
import DepthCanvas from '../DepthCanvas/DepthCanvas'

import './OrderBook.css'

type RawDecoded = {
	type: string
	timestamp: number
	sequence: number
	bids: Array<{ price: number; amount: number }>
	asks: Array<{ price: number; amount: number }>
}

export default function OrderBook() {
	const [orders, push] = useThrottledBuffer<RawDecoded>()
	const [tick, setTick] = useState<number>(0.01)
	const [bids, setBids] = useState<GroupOrder[]>([])
	const [asks, setAsks] = useState<GroupOrder[]>([])
	const [drift, setDrift] = useState<{ from: number; to: number } | null>(null)
	const lastSeqRef = useRef<number | null>(null)
	const workerRef = useRef<Worker | null>(null)

	useEffect(() => {
		if (typeof Worker !== 'undefined') {
			try {
				workerRef.current = new Worker(
					new URL('../../workers/groupWorker.ts', import.meta.url),
					{ type: 'module' }
				)
				workerRef.current.onmessage = (ev: MessageEvent) => {
					const { bids: gb, asks: ga } = ev.data
					setBids(gb)
					setAsks(ga)
				}
			} catch (e) {
				workerRef.current = null
			}
		}

		const onUpdate = (decoded: RawDecoded) => {
			push(decoded)
		}

		startSocket(onUpdate)
		return () => {
			stopSocket()
			if (workerRef.current) {
				workerRef.current.terminate()
				workerRef.current = null
			}
		}
	}, [push])

	useEffect(() => {
		if (!orders) return
		if (lastSeqRef.current !== null) {
			const gap = orders.sequence - lastSeqRef.current
			if (gap > 1) {
				setDrift({ from: lastSeqRef.current, to: orders.sequence })
				setTimeout(() => setDrift(null), 3000)
			}
		}
		lastSeqRef.current = orders.sequence

		const bidsPayload = orders.bids.map(b => ({
			price: b.price,
			amount: b.amount,
		}))
		const asksPayload = orders.asks.map(a => ({
			price: a.price,
			amount: a.amount,
		}))

		if (typeof Worker !== 'undefined' && workerRef.current) {
			workerRef.current.postMessage({
				bids: bidsPayload,
				asks: asksPayload,
				tick,
			})
			return
		}

		setBids(groupAndSort(bidsPayload, tick, 'bids'))
		setAsks(groupAndSort(asksPayload, tick, 'asks'))
	}, [orders, tick])

	const maxBid = useMemo(() => Math.max(0, ...bids.map(b => b.amount)), [bids])
	const maxAsk = useMemo(() => Math.max(0, ...asks.map(a => a.amount)), [asks])

	return (
		<>
			<div className='orderbook-root'>
				<div className='column'>
					<h3>
						Bids <span className='count'>({bids.length})</span>
					</h3>
					<DepthCanvas orders={bids} max={maxBid} side={'bids'} />
					<div className='list' style={{ position: 'relative', zIndex: 2 }}>
						{bids.length === 0 ? (
							<div className='no-data'>Нет данных</div>
						) : (
							bids.slice(0, 50).map((o, idx) => {
								const pct = maxBid ? Math.min(1, o.amount / maxBid) : 0
								return (
									<div
										className='row'
										key={idx}
										style={{
											background: `linear-gradient(90deg, rgba(155,229,168,${
												0.14 * pct
											}) 0%, transparent ${20 + pct * 80}%)`,
										}}
									>
										<div className='price'>{o.price.toFixed(2)}</div>
										<div className='amount'>{o.amount.toFixed(4)}</div>
									</div>
								)
							})
						)}
					</div>
				</div>

				<div className='column'>
					<h3>
						Asks <span className='count'>({asks.length})</span>
					</h3>
					<DepthCanvas orders={asks} max={maxAsk} side={'asks'} />
					<div className='list' style={{ position: 'relative', zIndex: 2 }}>
						{asks.length === 0 ? (
							<div className='no-data'>Нет данных</div>
						) : (
							asks.slice(0, 50).map((o, idx) => {
								const pct = maxAsk ? Math.min(1, o.amount / maxAsk) : 0
								return (
									<div
										className='row'
										key={idx}
										style={{
											background: `linear-gradient(90deg, transparent ${
												20 + pct * 80
											}%, rgba(156,195,255,${0.14 * pct}) 100%)`,
										}}
									>
										<div className='price'>{o.price.toFixed(2)}</div>
										<div className='amount'>{o.amount.toFixed(4)}</div>
									</div>
								)
							})
						)}
					</div>
				</div>
				<div className='controls'>
					<div style={{ display: 'flex', flexDirection: 'column' }}>
						<label style={{ fontSize: 12, color: 'var(--muted)' }}>
							Tick size
						</label>
						<select value={tick} onChange={e => setTick(Number(e.target.value))}>
							<option value={0.01}>0.01</option>
							<option value={0.1}>0.1</option>
							<option value={1.0}>1.0</option>
						</select>
					</div>
					<div
						style={{ marginLeft: 'auto', color: 'var(--muted)', fontSize: 13 }}
					>
						<small>Live: MockSocket 200 msg/s</small>
					</div>
				</div>
			</div>
				{drift && (
					<div className='drift-alert'>
						Пропуск пакетов: {drift.from} → {drift.to}
					</div>
				)}
		</>
	)
}
