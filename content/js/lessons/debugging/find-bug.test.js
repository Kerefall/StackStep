await test('пропуски не учитываются', () => assertEqual(averageAge([{ age: 20 }, {}, { age: 40 }]), 30));
await test('возраст 0 учитывается', () => assertEqual(averageAge([{ age: 0 }, { age: 10 }]), 5));
await test('возрастов нет', () => {
  assertEqual(averageAge([{}]), 0);
  assertEqual(averageAge([]), 0);
});
