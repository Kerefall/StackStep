await test('особые символы', () => assertEqual(searchLink(' a&b '), '/search?q=a%26b'));
await test('пробел внутри', () => assertEqual(searchLink('c d'), '/search?q=c%20d'));
await test('русский текст читается обратно', () => assertEqual(decodeURIComponent(searchLink('чай')), '/search?q=чай'));
