function rotate(names, weeks) {
  const result = [];
  for (let i = 0; i < names.length; i++) {
    result.push(names[(i + weeks) % names.length]);
  }
  return result;
}
