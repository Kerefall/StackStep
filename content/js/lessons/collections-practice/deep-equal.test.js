await test('простые значения', () => {
  assertEqual([deepEqual(1, 1), deepEqual('a', 'a'), deepEqual(null, null)], [true, true, true]);
  assertEqual([deepEqual(1, '1'), deepEqual(0, false), deepEqual('', null)], [false, false, false]);
});
await test('вложенные структуры', () => {
  assertEqual(deepEqual({ a: [1, { b: 2 }] }, { a: [1, { b: 2 }] }), true);
  assertEqual(deepEqual({ a: [1, { b: 2 }] }, { a: [1, { b: 3 }] }), false);
});
await test('порядок', () => {
  assertEqual(deepEqual([1, 2], [2, 1]), false);
  assertEqual(deepEqual({ x: 1, y: 2 }, { y: 2, x: 1 }), true);
});
await test('разная длина и лишние поля', () => {
  assertEqual(deepEqual([1], [1, 2]), false);
  assertEqual(deepEqual({ a: 1 }, { a: 1, b: null }), false);
});
await test('null, массив и объект', () => {
  assertEqual([deepEqual(null, {}), deepEqual({}, null), deepEqual([], {})], [false, false, false]);
});
