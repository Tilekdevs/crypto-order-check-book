import { useEffect, useRef } from 'react'
import type { Order } from '../../utils/groupByPrice'
import './DepthCanvas.css'

type Props = { orders: Order[]; max: number; side: 'bids' | 'asks' }

export default function DepthCanvas({ orders, max, side }: Props) {
	const canvasRef = useRef<HTMLCanvasElement | null>(null)

	useEffect(() => {
		try {
			const canvas = canvasRef.current
			if (!canvas) return
			const ctx = canvas.getContext('2d')
			if (!ctx) return

			canvas.style.background = 'transparent'

			const dpr = window.devicePixelRatio || 1
			const rect = canvas.getBoundingClientRect()
			const width = rect.width || canvas.clientWidth || 300
			const height = rect.height || canvas.clientHeight || 300

			const off = document.createElement('canvas')
			off.width = Math.max(1, width * dpr)
			off.height = Math.max(1, height * dpr)
			const offCtx = off.getContext('2d')
			if (!offCtx) return
			offCtx.setTransform(dpr, 0, 0, dpr, 0, 0)
			offCtx.clearRect(0, 0, width, height)

			if (!orders || orders.length === 0 || !max) {
				ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
				ctx.clearRect(0, 0, width, height)
				return
			}

			const rowH = 22
			const rows = Math.min(orders.length, Math.floor(height / rowH))
			for (let i = 0; i < rows; i++) {
				const o = orders[i]
				const pct = max ? Math.min(1, o.amount / max) : 0
				const barW = pct * width
				offCtx.fillStyle =
					side === 'bids' ? 'rgba(43,165,89,0.12)' : 'rgba(78,123,231,0.12)'
				const y = i * rowH
				if (side === 'bids') offCtx.fillRect(0, y, barW, rowH - 2)
				else offCtx.fillRect(width - barW, y, barW, rowH - 2)
			}

			ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
			ctx.clearRect(0, 0, width, height)
			ctx.drawImage(off, 0, 0, width, height)
		} catch (e) {
			console.error('DepthCanvas draw error', e)
		}
	}, [orders, max, side])

	return <canvas className='depth-canvas' ref={canvasRef} />
}
