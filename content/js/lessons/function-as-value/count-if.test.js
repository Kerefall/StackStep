await test('чётные числа', () => {
  assertEqual(countInRange(1, 10, (n) => n % 2 === 0), 5);
});
await test('границы входят в диапазон', () => {
  assertEqual(countInRange(3, 7, () => true), 5);
  assertEqual(countInRange(4, 4, (n) => n === 4), 1);
});
await test('пустой диапазон', () => {
  let calls = 0;
  assertEqual(countInRange(5, 4, () => { calls++; return true; }), 0);
  assertEqual(calls, 0, 'число вызовов check');
});
await test('отрицательные числа', () => {
  assertEqual(countInRange(-3, 3, (n) => n < 0), 3);
});
await test('истинные значения, а не только true', () => {
  assertEqual(countInRange(0, 4, (n) => n % 2), 2);
});
