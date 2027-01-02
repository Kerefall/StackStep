function dropRepeats(values) {
  const result = [];
  for (const value of values) {
    if (result.length === 0 || result.at(-1) !== value) result.push(value);
  }
  return result;
}
