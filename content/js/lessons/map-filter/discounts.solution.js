function salePrices(prices) {
  return prices.filter((price) => price >= 1000).map((price) => price - price / 10);
}
