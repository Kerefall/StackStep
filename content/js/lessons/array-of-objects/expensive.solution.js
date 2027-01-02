function expensiveNames(products, limit) {
  return products
    .filter((product) => product.price > limit)
    .toSorted((a, b) => b.price - a.price)
    .map((product) => product.name);
}
