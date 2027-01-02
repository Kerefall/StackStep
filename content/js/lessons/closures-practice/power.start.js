function power(base, exp) {
  return base * power(base, exp - 1);
}
