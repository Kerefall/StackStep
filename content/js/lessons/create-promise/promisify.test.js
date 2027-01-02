const __divide = (a, b, cb) => setTimeout(() => (b === 0 ? cb(new Error('деление на 0')) : cb(null, a / b)), 1);
await test('успех', async () => assertEqual(await promisify(__divide)(6, 3), 2));
await test('ошибка отклоняет промис', async () => {
  let message = null;
  try { await promisify(__divide)(1, 0); } catch (e) { message = e.message; }
  assertEqual(message, 'деление на 0');
});
await test('функция без других аргументов', async () => assertEqual(await promisify((cb) => cb(null, 'ok'))(), 'ok'));
