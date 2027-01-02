function debounce(fn, ms) {
  return (...args) => setTimeout(() => fn(...args), ms);
}
