// src/app/lib/orders.ts
export type OrderStatus = "active" | "cancelled";

export type Order = {
  id: string;
  eta: string;        // human-readable estimated delivery
  placedAt: number;   // timestamp
  itemCount: number;
  total: number;
  status: OrderStatus;
};

function read(): Order[] {
  try {
    const raw = localStorage.getItem("orders");
    if (raw) return JSON.parse(raw) as Order[];
    // migrate a single legacy order, if present
    const legacy = localStorage.getItem("lastOrder");
    if (legacy) return [{ ...(JSON.parse(legacy) as Order), status: "active" }];
    return [];
  } catch {
    return [];
  }
}

function write(list: Order[]) {
  try { localStorage.setItem("orders", JSON.stringify(list)); } catch {}
}

// Add a new order to the top of the history
export function addOrder(o: Omit<Order, "status">) {
  const list = read();
  list.unshift({ ...o, status: "active" });
  write(list);
}

export function getOrders(): Order[] {
  return read();
}

export function cancelOrder(id: string) {
  write(read().map((o) => (o.id === id ? { ...o, status: "cancelled" } : o)));
}
