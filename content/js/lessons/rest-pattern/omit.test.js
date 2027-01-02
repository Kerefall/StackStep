await test('одно поле', () => {
  assertEqual(omit({ id: 1, name: 'Ким', token: 'x' }, 'token'), { id: 1, name: 'Ким' });
});
await test('несколько полей и несуществующее', () => {
  assertEqual(omit({ a: 1, b: 2, c: 3 }, 'a', 'c', 'z'), { b: 2 });
});
await test('ложные значения сохраняются', () => {
  assertEqual(omit({ a: 0, b: '', c: null, d: 1 }, 'd'), { a: 0, b: '', c: null });
});
await test('без ключей возвращается копия', () => {
  const src = { a: 1 };
  const res = omit(src);
  assertEqual(res, { a: 1 });
  assert(res !== src, 'нужен новый объект');
});
await test('исходный объект не изменился', () => {
  const src = { a: 1, b: 2 };
  omit(src, 'a');
  assertEqual(src, { a: 1, b: 2 });
});
