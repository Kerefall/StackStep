function createNumbering(start, step = 1) {
  let next = start;
  return () => {
    const current = next;
    next += step;
    return current;
  };
}
