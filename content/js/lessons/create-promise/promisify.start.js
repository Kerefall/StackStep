function promisify(fn) {
  return (...args) => fn(...args);
}
