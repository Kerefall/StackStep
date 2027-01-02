function countdown(n) {
  if (n === 0) {
    return 'пуск';
  }
  const rest = countdown(n - 1);
  return `${n}, ${rest}`;
}
