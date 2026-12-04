export type Lot = {
  sale: string;
  lot: string;
  description: string;
  priceCents: number | null;
};

function isLot(value: unknown): value is Lot {
  if (typeof value !== "object" || value === null) return false;
  const row = value as Record<string, unknown>;
  return ["sale", "lot", "description"].every(
    key => typeof row[key] === "string" && row[key].trim().length > 0
  ) && (row.priceCents === null || (
    typeof row.priceCents === "number" &&
    Number.isSafeInteger(row.priceCents) && row.priceCents >= 0
  ));
}

// Each feed contains complete lot records. A missing lot stays in the inventory.
export function importLots(previous: ReadonlyMap<string, Lot>, feed: readonly unknown[]) {
  const inventory = new Map(previous);
  const review: { record: number; reason: string }[] = [];
  const seen = new Set<string>();
  let inserted = 0, updated = 0;
  for (const [index, row] of feed.entries()) {
    if (!isLot(row)) {
      review.push({record: index + 1, reason: "Invalid lot fields"});
      continue;
    }
    const key = JSON.stringify([row.sale, row.lot]);
    if (seen.has(key)) {
      review.push({record: index + 1, reason: "Repeated sale and lot within feed"});
      continue;
    }
    seen.add(key);
    const old = inventory.get(key);
    if (old && old.description === row.description && old.priceCents === row.priceCents) continue;
    inventory.set(key, {sale: row.sale, lot: row.lot, description: row.description, priceCents: row.priceCents});
    if (old) updated++;
    else inserted++;
  }
  return {inventory, inserted, updated, review};
}
