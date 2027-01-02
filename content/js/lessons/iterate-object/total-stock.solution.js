function totalStock(stock) {
  return Object.values(stock).reduce((sum, count) => sum + count, 0);
}
