await test('запасные настройки', async () => {
  assertEqual(await readSettings(async () => { throw new Error('сбой') }), { theme: 'light' });
});
await test('обычная загрузка', async () => {
  assertEqual(await readSettings(async () => ({ theme: 'dark' })), { theme: 'dark' });
});
