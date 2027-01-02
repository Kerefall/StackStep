function rotate(names, weeks) {
  for (let i = 0; i < weeks; i++) {
    names.push(names.shift());
  }
}
