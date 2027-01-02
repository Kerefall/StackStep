async function syncExpenses(items, send, { size = 2, attempts = 3 } = {}) {
  await send(items);
  return { sent: items.length, left: [] };
}
