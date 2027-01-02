await test('повторы подряд убраны', () => assertEqual(dropRepeats([5, 5, 7, 7, 7, 5]), [5, 7, 5]));
await test('без повторов', () => assertEqual(dropRepeats([1, 2, 1]), [1, 2, 1]));
await test('один элемент и пустой массив', () => {
  assertEqual(dropRepeats([0]), [0]);
  assertEqual(dropRepeats([]), []);
});
await test('исходный массив не изменился', () => {
  const v = [1, 1];
  dropRepeats(v);
  assertEqual(v, [1, 1]);
});
