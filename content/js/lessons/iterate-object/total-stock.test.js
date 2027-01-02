await test('несколько товаров', () => assertEqual(totalStock({ чай: 4, мёд: 6 }), 10));
await test('пустой склад', () => assertEqual(totalStock({}), 0));
