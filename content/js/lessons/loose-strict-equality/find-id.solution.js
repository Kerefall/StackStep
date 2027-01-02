function findById(items, id) {
  const number = Number(id);
  return items.find((item) => item.id === number);
}
