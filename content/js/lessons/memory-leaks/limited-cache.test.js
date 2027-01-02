await test('самая старая запись вытесняется', () => {
  const c = new LimitedCache(2);
  c.set('a', 1); c.set('b', 2); c.set('c', 3);
  assertEqual([c.has('a'), c.get('b'), c.get('c'), c.size], [false, 2, 3, 2]);
});
await test('обновление ничего не вытесняет', () => {
  const c = new LimitedCache(2);
  c.set('a', 1); c.set('b', 2); c.set('a', 9);
  assertEqual([c.get('a'), c.has('b'), c.size], [9, true, 2]);
  c.set('c', 3);
  assertEqual(c.has('a'), false, 'a остаётся самой старой');
});
await test('предел в одну запись', () => {
  const c = new LimitedCache(1);
  c.set('a', 1); c.set('b', 2);
  assertEqual([c.size, c.get('b')], [1, 2]);
});
