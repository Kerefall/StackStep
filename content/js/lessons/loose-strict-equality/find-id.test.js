const __items = [{ id: 7, name: 'Ян' }, { id: 12, name: 'Ия' }];
await test('строковый id', () => assertEqual(findById(__items, '7'), { id: 7, name: 'Ян' }));
await test('числовой id', () => assertEqual(findById(__items, 12), { id: 12, name: 'Ия' }));
await test('нет такого', () => assertEqual(findById(__items, '99'), undefined));
