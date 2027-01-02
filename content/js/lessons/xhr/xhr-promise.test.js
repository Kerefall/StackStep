const __xhr = (finish) => ({ log: [], open(m, u) { this.log.push(m, u); }, send() { setTimeout(() => finish(this), 1); } });
const __res = (p) => Promise.resolve(p).then((v) => v, (e) => e.message);
await test('успешный ответ', async () => {
  const x = __xhr((s) => { s.status = 200; s.response = { id: 1 }; s.onload(); });
  assertEqual(await __res(request(x, '/u')), { id: 1 });
  assertEqual(x.log, ['GET', '/u']);
});
await test('код ошибки', async () => assertEqual(await __res(request(__xhr((s) => { s.status = 404; s.onload(); }), '/u')), 'HTTP 404'));
await test('сбой сети', async () => assertEqual(await __res(request(__xhr((s) => s.onerror()), '/u')), 'Сеть недоступна'));
