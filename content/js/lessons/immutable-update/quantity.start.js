function setQuantity(cart, id, qty) {
  const item = cart.find((item) => item.id === id);
  item.qty = qty;
  return cart;
}
