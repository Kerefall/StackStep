function commonInterests(a, b) {
  const second = new Set(b);
  return [...new Set(a)].filter((item) => second.has(item));
}
