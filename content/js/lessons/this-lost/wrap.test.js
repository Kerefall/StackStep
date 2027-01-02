const __list = () => ({ items: [], add(name) { 'use strict'; this.items.push(name); } });
await test('все имена добавлены', () => {
  const l = __list();
  addAll(l, ['Ян', 'Ия']);
  assertEqual(l.items, ['Ян', 'Ия']);
});
await test('пустой набор', () => {
  const l = __list();
  addAll(l, []);
  assertEqual(l.items, []);
});
