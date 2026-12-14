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
// Quantities in bags. A batch holds up to 600 g.
// Cancellation releases the reservation; only dispatch decrements physical stock.
export function snapshot(
  phase: Phase,
  grams: 100 | 150 | 200 = 200,
  weight = 600,
  serial = 1,
) {
  if (
    ![100, 150, 200].includes(grams) ||
    !Number.isSafeInteger(serial) ||
    serial < 1 ||
    !Number.isInteger(weight) ||
    weight < grams ||
    weight > 600 ||
    weight % grams !== 0
  )
    throw RangeError("Invalid weight");
  const released = phase !== "pending";
  const packaged = released && phase !== "released" ? weight / grams : 0;
  const reserved = phase === "reserved" || phase === "accepted" ? 1 : 0;
  const dispatched = phase === "shipped" ? 1 : 0;
  const onHand = packaged - dispatched;
  const order =
    reserved || dispatched || phase === "cancelled"
      ? "ORD-" + String(serial).padStart(3, "0")
      : null;
  const batch = "TB-" + String(serial).padStart(2, "0");
  const parcel = packaged ? batch + "-P01" : null;
  return {
    batch,
    released,
    bulk: 600 - packaged * grams,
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
