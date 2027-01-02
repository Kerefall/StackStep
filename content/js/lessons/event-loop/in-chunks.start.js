function processInChunks(items, size, handle, done) {
  items.forEach(handle);
  done();
}
