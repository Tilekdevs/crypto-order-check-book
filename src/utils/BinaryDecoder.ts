interface RawOrderItem extends Array<string | number> {}
interface NormalizedOrder {
  price: number;
  amount: number;
  raw: RawOrderItem;
}

interface DepthUpdate {
  type: 'DEPTH_UPDATE';
  timestamp: number;
  sequence: number;
  bids: NormalizedOrder[];
  asks: NormalizedOrder[];
  meta: { packetId: number };
}

interface RawDepthData {
  u: number;
  b: RawOrderItem[];
  a: RawOrderItem[];
}

export class BinaryDecoder {
  processedCount: number = 0;

  decode(rawData: RawDepthData): DepthUpdate {
    this.processedCount++;

    if (!rawData) {
      throw new Error("Empty buffer");
    }

    return {
      type: 'DEPTH_UPDATE' as const,
      timestamp: Date.now(),
      sequence: rawData.u,
      bids: this._normalizeList(rawData.b),
      asks: this._normalizeList(rawData.a),
      meta: { packetId: this.processedCount }
    };
  }

  private _normalizeList(list: RawOrderItem[]): NormalizedOrder[] {
    return list.map(item => ({
      price: parseFloat(item[0] as string),
      amount: parseFloat(item[1] as string),
      raw: item
    }));
  }
}
