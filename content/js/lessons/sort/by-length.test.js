await test('три наибольших', () => assertEqual(topThree([5, 100, 20, 9]), [100, 20, 9]));
await test('меньше трёх', () => assertEqual(topThree([1, 2]), [2, 1]));
await test('исходный массив не изменился', () => {
  const s = [1, 3, 2];
  topThree(s);
  assertEqual(s, [1, 3, 2]);
});
