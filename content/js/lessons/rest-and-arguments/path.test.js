await test('несколько частей', () => {
  assertEqual(buildPath('docs', 'js', 'intro'), '/docs/js/intro');
  assertEqual(buildPath('a', 'b', 'c', 'd'), '/a/b/c/d');
});
await test('одна часть', () => assertEqual(buildPath('docs'), '/docs'));
await test('пустые строки пропускаются', () => {
  assertEqual(buildPath('docs', '', 'js'), '/docs/js');
  assertEqual(buildPath('', ''), '/');
});
await test('вызов без аргументов', () => assertEqual(buildPath(), '/'));
