
export type Side = "long" | "short";
export type OrderType = "market" | "limit";
export type OrderStatus =
  | "resting"
  | "filled"
  | "partially_filled"
  | "cancelled"
  | "rejected";

export interface Order {
    orderId  :string,
    clientOrderId? : string,
    userId : string,
    symbol : string,
    side : Side,
    type : OrderType,
    price : number,
    quantity : number,
    remaining : number,
    leverage : number,
    postOnly : boolean,
    status : OrderStatus,
    createdAt : number
}

export interface Fill {
     price: number;
  quantity: number;
  makerOrderId: string;
  makerUserId: string;
  takerUserId: string;
}

export interface Position {
    symbol : string;
    side : Side;
    quantity : number;
    averageEntryPrice : number;
    margin : number;
    leverage : number;
}

export interface User {
    userId : string;
    availableBalance : number;
    lockedMargin : number;
    realizedPnl : number;
    positions: Map<string, Position>;
}

export interface RestingOrder extends Order {
    type  :"limit";
}

export interface Orderbook {
    bids : RestingOrder[];
    asks : RestingOrder[];

}

export interface OrderRequest {
  userId: string;
  symbol: string;
  side: "long" | "short";
  type: "market" | "limit";
  price?: number;
  quantity: number;
  leverage?: number;
  postOnly?: boolean;
  clientOrderId?: string;
}


export const users = new Map<string, User>();
export const orders = new Map<string, Order>();
export const positions = new Map<string, Position>();
export const orderBook = new Map<string, { bids: any[], asks: any[] }>();
export const insuranceFund = new Map<string, number>();
export const adlEvents : any[] = [];
export let orderCounter = 0;

export function reset() {
    users.clear();
    orders.clear();
    orderBook.clear();
    insuranceFund.clear();
    adlEvents.length = 0;
    orderCounter = 0;
}

export function nextOrderId() {
    return `order-${++orderCounter}`;
}
