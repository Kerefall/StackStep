await test('имена найдены', () => assertEqual(withNames([{ id: 1, userId: 7 }, { id: 2, userId: 9 }], [{ id: 7, name: 'Ия' }]), [{ id: 1, name: 'Ия' }, { id: 2, name: 'неизвестно' }]));
await test('пустые данные', () => assertEqual(withNames([], []), []));
await test('покупатели читаются один раз', () => {
  let reads = 0;
  const users = Array.from({ length: 50 }, (_, i) => ({ get id() { reads++; return i; }, name: `u${i}` }));
  const orders = Array.from({ length: 50 }, (_, i) => ({ id: i, userId: 49 - i }));
  const result = withNames(orders, users);
  assertEqual(result[0], { id: 0, name: 'u49' });
  assert(reads <= 150, `поле id прочитано ${reads} раз: список просматривается снова и снова`);
});
