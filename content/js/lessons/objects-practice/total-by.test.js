await test('суммы по категориям', () => assertEqual(totalsByCategory([{ category: 'еда', sum: 300 }, { category: 'дом', sum: 900 }, { category: 'еда', sum: 200 }]), { 'еда': 500, 'дом': 900 }));
await test('нулевой расход', () => assertEqual(totalsByCategory([{ category: 'подарки', sum: 0 }]), { 'подарки': 0 }));
await test('нет расходов', () => assertEqual(totalsByCategory([]), {}));
