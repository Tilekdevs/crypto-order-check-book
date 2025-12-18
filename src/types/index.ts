export type RawOrder = { price: number; amount: number }
export type DecodedDepth = {
	type: string
	timestamp: number
	sequence: number
	bids: RawOrder[]
	asks: RawOrder[]
}
