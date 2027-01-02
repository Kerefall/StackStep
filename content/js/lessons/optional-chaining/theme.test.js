await test('тема задана', () => assertEqual(getTheme({ settings: { theme: 'dark' } }), 'dark'));
await test('части данных нет', () => {
  assertEqual(getTheme({ settings: {} }), 'light');
  assertEqual(getTheme({}), 'light');
  assertEqual(getTheme({ settings: null }), 'light');
});
await test('пользователя нет', () => {
  assertEqual(getTheme(null), 'light');
  assertEqual(getTheme(undefined), 'light');
});
