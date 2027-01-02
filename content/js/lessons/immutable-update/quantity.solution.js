function setQuantity(cart, id, qty) {
  if (qty <= 0) return cart.filter((item) => item.id !== id);
  return cart.map((item) => (item.id === id ? { ...item, qty } : item));
}
