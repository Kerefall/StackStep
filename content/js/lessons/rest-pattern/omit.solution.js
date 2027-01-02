function omit(source, ...keys) {
  const entries = Object.entries(source).filter(([key]) => !keys.includes(key));
  return Object.fromEntries(entries);
}
