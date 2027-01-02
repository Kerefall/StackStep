await test('осветление с ограничением', () => assertEqual(Array.from(brighten(new Uint8Array([10, 250]), 20)), [30, 255]));
await test('затемнение', () => assertEqual(Array.from(brighten(new Uint8Array([10, 250]), -20)), [0, 230]));
await test('новый массив того же вида', () => {
  const src = new Uint8Array([1]);
  const res = brighten(src, 1);
  assert(res instanceof Uint8Array && res !== src, 'нужен новый Uint8Array');
  assertEqual(src[0], 1);
});
