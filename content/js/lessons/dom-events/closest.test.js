const __list = { tag: 'ul', id: 'list', parent: null };
const __row = { tag: 'li', id: 'row', parent: __list };
const __icon = { tag: 'span', id: 'icon', parent: __row };
await test('поиск среди родителей', () => {
  assertEqual(closest(__icon, (n) => n.tag === 'li')?.id, 'row');
  assertEqual(closest(__icon, (n) => n.tag === 'ul')?.id, 'list');
});
await test('подходит сам узел', () => assertEqual(closest(__icon, () => true)?.id, 'icon'));
await test('ничего не найдено', () => assertEqual(closest(__icon, () => false), null));
