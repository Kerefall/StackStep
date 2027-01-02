await test('обычный объект', () => {
  const u = { name: 'А' };
  assertEqual(rename(u, 'Б'), true);
  assertEqual(u.name, 'Б');
});
await test('замороженный объект', () => {
  const u = Object.freeze({ name: 'А' });
  assertEqual(rename(u, 'Б'), false);
  assertEqual(u.name, 'А');
});
