function makeAd({ title, price = 0, city = 'Москва' }) {
  const cost = price === 0 ? 'бесплатно' : `${price} руб.`;
  return `${title}, ${cost}, ${city}`;
}
