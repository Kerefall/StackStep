await test('правильный код', () => assertEqual(isPin('0420'), true));
await test('неправильные коды', () => assertEqual(['42', '12345', '12a4', ''].map((t) => isPin(t)), [false, false, false, false]));
await test('числа из текста', () => assertEqual(findNumbers('3 кг за 250 руб.'), [3, 250]));
await test('чисел нет', () => assertEqual(findNumbers('нет'), []));
