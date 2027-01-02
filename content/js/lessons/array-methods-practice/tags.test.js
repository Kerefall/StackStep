await test('очистка, повторы и короткие теги', () => {
  assertEqual(normalizeTags([' CSS', 'js', 'JS ', 'a', '']), ['css', 'js']);
});
await test('сортировка', () => {
  assertEqual(normalizeTags(['node', 'api', 'Node', 'html']), ['api', 'html', 'node']);
});
await test('длина проверяется после очистки', () => {
  assertEqual(normalizeTags(['  x  ', ' go ']), ['go']);
});
await test('пустой массив', () => {
  assertEqual(normalizeTags([]), []);
});
await test('исходный массив не изменился', () => {
  const tags = ['b2', ' A1 '];
  normalizeTags(tags);
  assertEqual(tags, ['b2', ' A1 ']);
});
