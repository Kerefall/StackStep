await test('шесть элементов', () => assertEqual(edges([1, 2, 3, 4, 5, 6]), [1, 2, 5, 6]));
await test('ровно четыре', () => assertEqual(edges(['a', 'b', 'c', 'd']), ['a', 'b', 'c', 'd']));
await test('исходный массив не изменился', () => {
  const list = [1, 2, 3, 4, 5];
  edges(list);
  assertEqual(list, [1, 2, 3, 4, 5]);
});
