await test('все длинные', () => assertEqual(allLongEnough(['12345678', 'qwertyuiop']), true));
await test('есть короткий', () => assertEqual(allLongEnough(['12345678', '1']), false));
await test('первый короткий', () => assertEqual(firstShort(['12345678', 'abc', 'de']), 'abc'));
await test('коротких нет', () => assertEqual(firstShort(['12345678']), undefined));
