const __api = { getUser: async (id) => ({ id, city: id === 1 ? 'Омск' : 'Сочи' }), getWeather: async (c) => (c === 'Омск' ? 'снег' : 'дождь') };
await test('погода получена', async () => {
  assertEqual(await weatherFor(1, __api), 'Омск: снег');
  assertEqual(await weatherFor(2, __api), 'Сочи: дождь');
});
await test('отказ любого запроса', async () => {
  const bad = async () => { throw new Error('сеть'); };
  assertEqual(await weatherFor(1, { ...__api, getUser: bad }), 'Нет данных');
  assertEqual(await weatherFor(1, { ...__api, getWeather: bad }), 'Нет данных');
});
