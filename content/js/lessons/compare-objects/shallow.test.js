await test('одинаковые данные', () => {
  assertEqual(shallowEqual({ x: 1, y: 2 }, { y: 2, x: 1 }), true);
  assertEqual(shallowEqual({}, {}), true);
});
await test('разные значения и наборы ключей', () => {
  assertEqual(shallowEqual({ x: 1 }, { x: 2 }), false);
  assertEqual(shallowEqual({ x: 1 }, { x: 1, y: 2 }), false);
  assertEqual(shallowEqual({ x: 1, y: 2 }, { x: 1 }), false);
});
await test('вложенные объекты сравниваются по ссылке', () => {
  const list = [1];
  assertEqual(shallowEqual({ list }, { list }), true);
  assertEqual(shallowEqual({ list: [1] }, { list: [1] }), false);
});
await test('NaN равен себе', () => assertEqual(shallowEqual({ x: NaN }, { x: NaN }), true));
await test('undefined отличается от отсутствия поля', () => {
  assertEqual(shallowEqual({ a: undefined }, { b: undefined }), false);
});
