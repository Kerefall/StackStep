await test('успешный ответ', async () => {
  let asked;
  const f = async (url) => { asked = url; return { ok: true, status: 200, json: async () => ({ id: 5 }) }; };
  assertEqual(await getJson('/a', f), { id: 5 });
  assertEqual(asked, '/a');
});
await test('код ошибки', async () => {
  for (const status of [404, 500]) {
    let message = null;
    try { await getJson('/a', async () => ({ ok: false, status, json: async () => ({}) })); } catch (e) { message = e.message; }
    assertEqual(message, `HTTP ${status}`);
  }
});
await test('сбой сети проходит наружу', async () => {
  let message = null;
  try { await getJson('/a', async () => { throw new TypeError('нет сети'); }); } catch (e) { message = e.message; }
  assertEqual(message, 'нет сети');
});
