await test('все поля', () => assertEqual(makeAd({ title: 'Диван', price: 5000, city: 'Тула' }), 'Диван, 5000 руб., Тула'));
await test('значения по умолчанию', () => assertEqual(makeAd({ title: 'Котята' }), 'Котята, бесплатно, Москва'));
await test('порядок полей не важен', () => assertEqual(makeAd({ city: 'Омск', title: 'Стол', price: 1 }), 'Стол, 1 руб., Омск'));
