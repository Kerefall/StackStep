await test('небольшие числа', () => assertEqual([bigFactorial(0), bigFactorial(1), bigFactorial(5)], ['1', '1', '120']));
await test('точный результат для больших', () => {
  assertEqual(bigFactorial(25), '15511210043330985984000000');
  assertEqual(bigFactorial(30), '265252859812191058636308480000000');
});
