import assert from "node:assert/strict";
import test from "node:test";
import {importLots} from "./import.ts";

test("replaying a sale and its correction preserves inventory and lot IDs", () => {
  const lot = {sale: "winter", lot: "001", description: "Touring car", priceCents: null};
  const otherSale = {...lot, sale: "spring"};
  const first = importLots(new Map(), [lot, otherSale]);
  assert.equal(first.inserted, 2);
  const corrected = {...lot, priceCents: 125000};
  const next = importLots(first.inventory, [corrected]);
  assert.equal(next.updated, 1);
  assert.equal(next.inserted, 0);
  const replay = importLots(next.inventory, [corrected]);
  assert.deepEqual(replay.inventory, next.inventory);
  assert.equal(replay.inventory.size, 2);
  assert.equal(replay.updated + replay.inserted, 0);
  assert.deepEqual([...replay.inventory.values()], [corrected, otherSale]);
  assert.deepEqual([...first.inventory.values()], [lot, otherSale]);
});

test("invalid and duplicate records appear in the review report", () => {
  const lot = {sale: "winter", lot: "002", description: "Roadster", priceCents: 0};
  const result = importLots(new Map(), [lot, {...lot, priceCents: 1}, {...lot, priceCents: -1}]);
  assert.deepEqual(result.review.map(item => item.record), [2, 3]);
  assert.equal(result.inventory.size, 1);
  assert.deepEqual([...result.inventory.values()], [lot]);
});
