function processInChunks(items, size, handle, done) {
  let index = 0;
  const next = () => {
    const end = Math.min(index + size, items.length);
    while (index < end) {
      handle(items[index]);
      index++;
    }
    if (index < items.length) setTimeout(next, 0);
    else done();
  };
  next();
}
