function parsePrice(text) {
  const price = Number(text);
  if (Number.isNaN(price)) throw new TypeError(`Не число: ${text}`);
  if (price < 0) throw new RangeError('Цена меньше нуля');
  return price;
}
