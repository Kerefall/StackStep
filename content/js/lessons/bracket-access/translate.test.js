await test('перевод найден', () => assertEqual(translate('cat', { cat: 'кот' }), 'кот'));
await test('перевода нет', () => assertEqual(translate('dog', { cat: 'кот' }), 'dog'));
await test('ключ с пробелом', () => assertEqual(translate('ice cream', { 'ice cream': 'мороженое' }), 'мороженое'));
