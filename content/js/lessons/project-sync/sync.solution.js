async function syncExpenses(items, send, { size = 2, attempts = 3 } = {}) {
  let sent = 0;
  while (sent < items.length) {
    const part = items.slice(sent, sent + size);
    const ok = await trySend(part, send, attempts);
    if (!ok) break;
    sent += part.length;
  }
  return { sent, left: items.slice(sent) };
}

async function trySend(part, send, attempts) {
  for (let i = 0; i < attempts; i++) {
    try {
      await send(part);
      return true;
    } catch {
      // попробуем ещё раз
    }
  }
  return false;
}
