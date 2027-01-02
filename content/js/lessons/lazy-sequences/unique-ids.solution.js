function* freeIds(taken) {
  const busy = new Set(taken);
  for (let id = 1; ; id++) {
    if (!busy.has(id)) yield id;
  }
}
