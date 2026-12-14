import { test } from "node:test";
import assert from "node:assert/strict";
import { snapshot, transition, transitions } from "../app/batch.ts";
import { publicFields } from "../api/published.mjs";
import ids from "../app/ids.json" with { type: "json" };
test("batch conserves mass and reservation through shipment", () => {
  let p = "pending";
  for (const [action, phase, available, onHand] of [
    ["release", "released", 0, 0],
    ["pack", "packed", 3, 3],
    ["order", "reserved", 2, 3],
    ["accept", "accepted", 2, 3],
    ["ship", "shipped", 2, 2],
  ]) {
    p = transition(p, action);
    const s = snapshot(p);
    assert.deepEqual([p, s.available, s.onHand], [phase, available, onHand]);
    assert.equal(transition(p, action), p);
    assert.equal(s.bulk + 200 * (s.onHand + s.dispatched), 600);
    assert.equal(s.available + s.reserved, s.onHand);
  }
  assert.equal(snapshot(p).trace, "TB-01 → TB-01-P01 → ORD-001");
  assert.equal(transition(p, "cancel"), p);
});
test("cancellation restores stock without deleting the order", () => {
  for (const phase of ["reserved", "accepted"]) {
    const s = snapshot(transition(phase, "cancel"));
    assert.deepEqual(
      [s.available, s.reserved, s.dispatched, s.order],
      [3, 0, 0, "ORD-001"],
    );
  }
});
test("cannot skip phases and reset never reuses an active reservation", () => {
  for (const p of Object.keys(transitions)) {
    assert.equal(transition(p, "reset"), "pending");
    for (const action of [
      "release",
      "pack",
      "order",
      "accept",
      "ship",
      "cancel",
    ])
      if (!(action in transitions[p])) assert.equal(transition(p, action), p);
  }
});
test("published fields are whitelisted and rollback removes overrides", () => {
  const data = {
    content: {
      beans: {
        sidamo: {
          name: "新名称",
          notes: ["茶"],
          cost: 1,
          price: 42,
          image: "external",
        },
        other: { name: "unknown" },
        huila: { notes: [123] },
      },
    },
  };
  assert.deepEqual(publicFields(data, ids), {
    sidamo: { name: "新名称", notes: ["茶"] },
  });
  assert.deepEqual(publicFields({ content: {} }, ids), {});
  assert.deepEqual(publicFields({ content: null }, ids), {});
  assert.throws(() => publicFields({}, ids));
});
