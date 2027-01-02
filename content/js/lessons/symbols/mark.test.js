await test('метка ставится', () => {
  const o = {};
  assertEqual(isSeen(o), false);
  markSeen(o);
  assertEqual(isSeen(o), true);
});
await test('метка не видна снаружи', () => {
  const o = { a: 1 };
  markSeen(o);
  assertEqual([Object.keys(o), JSON.stringify(o)], [['a'], '{"a":1}']);
});
await test('поле seen не затронуто', () => {
  const o = { seen: 'нет' };
  markSeen(o);
  assertEqual(o.seen, 'нет');
  assertEqual(isSeen({ seen: true }), false);
});
