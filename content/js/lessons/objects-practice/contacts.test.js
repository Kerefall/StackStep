await test('город есть', () => {
  assertEqual(deliveryList([{ name: 'Юля', address: { city: 'Тула' } }]), ['Юля — Тула']);
});
await test('адреса нет, он null или без города', () => {
  assertEqual(
    deliveryList([{ name: 'А' }, { name: 'Б', address: null }, { name: 'В', address: {} }]),
    ['А — самовывоз', 'Б — самовывоз', 'В — самовывоз'],
  );
});
await test('пустая строка вместо города', () => {
  assertEqual(deliveryList([{ name: 'Г', address: { city: '' } }]), ['Г — самовывоз']);
});
await test('сортировка по имени без изменения исходных данных', () => {
  const data = [{ name: 'Юля', address: { city: 'Тула' } }, { name: 'Артём' }];
  assertEqual(deliveryList(data), ['Артём — самовывоз', 'Юля — Тула']);
  assertEqual(data[0].name, 'Юля');
});
await test('пустой список', () => {
  assertEqual(deliveryList([]), []);
});
