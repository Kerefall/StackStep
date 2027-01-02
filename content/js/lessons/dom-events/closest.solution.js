function closest(node, check) {
  let current = node;
  while (current !== null) {
    if (check(current)) return current;
    current = current.parent;
  }
  return null;
}
