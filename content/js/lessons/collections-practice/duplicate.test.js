await test('берётся самый ранний повтор', () => {
  assertEqual(firstDuplicate(['a', 'b', 'c', 'b', 'a']), 'b');
  assertEqual(firstDuplicate([7, 7, 1, 1]), 7);
});
await test('повторов нет', () => {
  assertEqual(firstDuplicate([1, 2, 3]), null);
  assertEqual(firstDuplicate([]), null);
});
await test('ноль и пустая строка', () => {
  assertEqual(firstDuplicate([0, 5, 0]), 0);
  assertEqual(firstDuplicate(['', 'x', '']), '');
});
await test('число и строка различаются', () => {
  assertEqual(firstDuplicate([1, '1', 2]), null);
});
await test('большой массив', () => {
  const big = Array.from({ length: 100000 }, (_, i) => i);
  big.push(99999);
  assertEqual(firstDuplicate(big), 99999);
});
