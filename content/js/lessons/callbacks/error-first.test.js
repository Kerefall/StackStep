const __run = (text) => new Promise((resolve) => parseLater(text, (...args) => resolve(args)));
await test('успешный разбор', async () => assertEqual(await __run('[1]'), [null, [1]]));
await test('испорченный текст', async () => {
  const [error, data] = await __run('[1');
  assert(error instanceof SyntaxError, 'первым должен прийти SyntaxError');
  assertEqual(data, undefined);
});
await test('колбэк вызывается не сразу', async () => {
  let called = false;
  const p = new Promise((resolve) => parseLater('1', () => { called = true; resolve(); }));
  assertEqual(called, false);
  await p;
});
