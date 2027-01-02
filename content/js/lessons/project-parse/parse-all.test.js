const __parse = (s) => { if (s.startsWith('bad')) throw new Error(`Ой: ${s}`); return s; };
await test('записи и ошибки разделены', () => assertEqual(parseStatement('a\n\nbad1\nb\nbad2', __parse), { expenses: ['a', 'b'], errors: [{ line: 3, message: 'Ой: bad1' }, { line: 5, message: 'Ой: bad2' }] }));
await test('пустой текст', () => assertEqual(parseStatement('\n  \n', __parse), { expenses: [], errors: [] }));
