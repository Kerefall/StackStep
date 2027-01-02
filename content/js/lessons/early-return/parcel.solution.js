function getParcelPrice(weight) {
  if (weight <= 0) return 0;
  if (weight > 10) return -1;
  if (weight <= 1) return 200;
  return 200 + (weight - 1) * 50;
}
