await test('цена со скидкой', () => {
  assertEqual(new SaleProduct('Чай', 200, 10).getPrice(), 180);
  assertEqual(new SaleProduct('Мёд', 400, 0).getPrice(), 400);
});
await test('унаследованный label', () => assertEqual(new SaleProduct('Чай', 200, 10).label(), 'Чай: 180'));
await test('это разновидность Product', () => assert(new SaleProduct('Чай', 1, 1) instanceof Product, 'нужно наследование'));
await test('обычный товар не изменился', () => assertEqual(new Product('Чай', 200).label(), 'Чай: 200'));
