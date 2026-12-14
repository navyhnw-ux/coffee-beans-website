export const transitions = {
  pending: { release: "released" },
  released: { pack: "packed" },
  packed: { order: "reserved" },
  reserved: { accept: "accepted", cancel: "cancelled" },
  accepted: { ship: "shipped", cancel: "cancelled" },
  shipped: {},
  cancelled: {},
} as const;
export type Phase = keyof typeof transitions;
export type Action =
  | "release"
  | "pack"
  | "order"
  | "accept"
  | "ship"
  | "cancel"
  | "reset";
export function transition(phase: Phase, action: Action): Phase {
  if (action === "reset") return "pending";
  const row: Partial<Record<Action, Phase>> = transitions[phase];
  return row[action] ?? phase;
}
// Quantities in bags. One 600 g batch becomes three 200 g bags.
// Cancellation releases the reservation; only dispatch decrements physical stock.
export function snapshot(phase: Phase) {
  const released = phase !== "pending";
  const packaged = released && phase !== "released" ? 3 : 0;
  const reserved = phase === "reserved" || phase === "accepted" ? 1 : 0;
  const dispatched = phase === "shipped" ? 1 : 0;
  const onHand = packaged - dispatched;
  const order =
    reserved || dispatched || phase === "cancelled" ? "ORD-001" : null;
  const batch = "TB-01";
  const parcel = packaged ? batch + "-P01" : null;
  return {
    batch,
    released,
    bulk: 600 - packaged * 200,
    packaged,
    reserved,
    dispatched,
    onHand,
    available: onHand - reserved,
    order,
    parcel,
    trace: parcel
      ? [batch, parcel, ...(order ? [order] : [])].join(" → ")
      : batch,
  };
}
