function countInRange(from, to, check) {
  let count = 0;
  for (let n = from; n <= to; n++) {
    if (check(n)) count++;
  }
  return count;
}
