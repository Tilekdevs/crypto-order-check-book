/// <reference types="vite/client" />
import { BinaryDecoder } from '../utils/BinaryDecoder'
import { MockSocket } from '../utils/MockSocket'

const decoder = new BinaryDecoder()
let socket: WebSocket | MockSocket | null = null
let onMessageCb: ((decoded: any) => void) | null = null
let seq = 0

export function startSocket(onMessage: (decoded: any) => void) {
	onMessageCb = onMessage

	const useMock = import.meta.env.VITE_USE_MOCK === '1' || true

	if (useMock) {
		socket = new MockSocket()
		;(socket as MockSocket).on('message', handleRaw)
	} else {
		socket = new WebSocket('wss://stream.binance.com:9443/ws/btcusdt@depth')
		socket.addEventListener('message', (evt: MessageEvent<string>) => {
			try {
				const parsed = JSON.parse(evt.data)
				handleRaw(parsed)
			} catch (e) {
				console.error('Invalid message', e)
			}
		})
	}
}

function handleRaw(raw: any) {
	try {
		const decoded = decoder.decode(raw)
		onMessageCb && onMessageCb(decoded)
	} catch (e) {
		console.error('decode error', e)
	}
}

export function stopSocket() {
	if (!socket) return
	if ((socket as MockSocket).off)
		(socket as MockSocket).off('message', handleRaw)
	if ((socket as WebSocket).close) (socket as WebSocket).close()
	socket = null
}
