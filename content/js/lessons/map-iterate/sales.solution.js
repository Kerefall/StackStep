function topProducts(sales, limit) {
  const totals = new Map();
  for (const { name, qty } of sales) {
    totals.set(name, (totals.get(name) ?? 0) + qty);
  }
  return [...totals].toSorted((a, b) => b[1] - a[1]).slice(0, limit);
}
