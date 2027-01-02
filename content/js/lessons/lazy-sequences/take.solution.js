function* take(source, n) {
  if (n <= 0) return;
  let count = 0;
  for (const value of source) {
    yield value;
    count++;
    if (count >= n) return;
  }
}
