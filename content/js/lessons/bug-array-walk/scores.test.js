await test('разная длина чисел', () => {
  assertEqual(topScores([9, 100, 25, 3]), [100, 25, 9]);
});
await test('исходный массив цел', () => {
  const data = [1, 20, 3];
  topScores(data);
  assertEqual(data, [1, 20, 3]);
});
await test('меньше трёх', () => {
  assertEqual(topScores([5, 40]), [40, 5]);
});
