const __p = () => ({ name: 'Юна', address: { city: 'Псков', street: 'Лесная' } });
await test('город заменён, остальное на месте', () => assertEqual(moveTo(__p(), 'Сочи'), { name: 'Юна', address: { city: 'Сочи', street: 'Лесная' } }));
await test('исходные данные не изменились', () => {
  const p = __p();
  const r = moveTo(p, 'Сочи');
  assertEqual(p, __p());
  assert(r !== p && r.address !== p.address, 'нужны новые объекты');
});
