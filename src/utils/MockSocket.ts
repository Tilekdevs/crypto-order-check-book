type MessageHandler = (payload: any) => void

export class MockSocket {
  private handlers: Record<string, MessageHandler[]> = {}
  private t?: number
  private seq = 0

  constructor() {
    this.t = window.setInterval(() => this.emitUpdate(), 5)
  }

  on(type: string, fn: MessageHandler) {
    this.handlers[type] = this.handlers[type] || []
    this.handlers[type].push(fn)
  }

  off(type: string, fn: MessageHandler) {
    this.handlers[type] = (this.handlers[type] || []).filter(h => h !== fn)
  }

  close() {
    if (this.t) clearInterval(this.t)
  }

  private emit(type = 'message', payload?: any) {
    ;(this.handlers[type] || []).forEach(h => h(payload))
  }

  private emitUpdate() {
    const priceBase = 43000
    const bids = [] as [string, string][]
    const asks = [] as [string, string][]
    for (let i = 0; i < 5; i++) {
      const p = (priceBase - Math.random() * 100).toFixed(2)
      bids.push([p, (Math.random() * 5).toFixed(4)])
    }

    for (let i = 0; i < 5; i++) {
      const p = (priceBase + Math.random() * 100).toFixed(2)
      asks.push([p, (Math.random() * 5).toFixed(4)])
    }

    const msg = { u: ++this.seq, b: bids, a: asks }
    this.emit('message', msg)
  }
}
