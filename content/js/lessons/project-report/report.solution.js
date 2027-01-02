function buildReport(expenses, month) {
  const totals = new Map();
  let all = 0;
  for (const { date, category, kop } of expenses) {
    if (!date.startsWith(month)) continue;
    totals.set(category, (totals.get(category) ?? 0) + kop);
    all += kop;
  }
  return [...totals]
    .map(([category, kop]) => ({ category, kop, percent: Math.round(kop / all * 100) }))
    .toSorted((a, b) => b.kop - a.kop || (a.category < b.category ? -1 : 1));
}
