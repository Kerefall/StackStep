function cartTotal(items) {
  return items
    .map(item => item.price * item.count)
    .reduce((sum, value) => sum + value, 0);
}
