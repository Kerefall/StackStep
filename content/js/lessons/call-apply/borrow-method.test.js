const __printer = { label(currency) { return `${this.name}: ${this.price} ${currency}`; } };
await test('метод вызван для каждого товара', () => assertEqual(labels([{ name: 'Чай', price: 90 }, { name: 'Мёд', price: 400 }], __printer), ['Чай: 90 ₽', 'Мёд: 400 ₽']));
await test('товары не изменились', () => {
  const item = { name: 'Чай', price: 90 };
  labels([Object.freeze(item)], __printer);
  assertEqual(Object.keys(item), ['name', 'price']);
});
