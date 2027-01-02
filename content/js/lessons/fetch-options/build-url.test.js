await test('пустые значения пропущены', () => assertEqual(buildUrl('/items', { q: 'tea', page: 0, tag: '', a: null, b: undefined, sale: false }), '/items?q=tea&page=0&sale=false'));
await test('нет параметров', () => {
  assertEqual(buildUrl('/items', {}), '/items');
  assertEqual(buildUrl('/items', { q: '' }), '/items');
});
await test('особые символы закодированы', () => assertEqual(buildUrl('/s', { q: 'a&b=c' }), '/s?q=a%26b%3Dc'));
