await test('имя подставлено', async () => {
  assertEqual(await greeting(async () => ({ name: 'Лена' })), 'Привет, Лена!');
});
await test('другое имя', async () => {
  assertEqual(await greeting(async () => ({ name: 'Ян' })), 'Привет, Ян!');
});
