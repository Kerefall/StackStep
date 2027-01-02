function memoize(fn) {
  return (obj) => fn(obj);
}
