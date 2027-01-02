await test('подписка и отписка', () => {
  const s = new ExpenseStore(), log = [];
  const off = s.subscribe((items) => log.push(items.length));
  s.add({ kop: 1 }); s.add({ kop: 2 });
  off();
  s.add({ kop: 3 });
  assertEqual(log, [1, 2]);
  assertEqual(s.items.length, 3);
});
await test('несколько подписчиков', () => {
  const s = new ExpenseStore();
  let a = 0, b = 0;
  const offA = s.subscribe(() => a++);
  s.subscribe(() => b++);
  s.add({}); offA(); s.add({});
  assertEqual([a, b], [1, 2]);
});
await test('список защищён от изменений снаружи', () => {
  const s = new ExpenseStore();
  s.add({ kop: 1 });
  s.items.push('лишнее');
  assertEqual(s.items, [{ kop: 1 }]);
  s.subscribe((items) => { items.length = 0; });
  s.add({ kop: 2 });
  assertEqual(s.items.length, 2);
});
