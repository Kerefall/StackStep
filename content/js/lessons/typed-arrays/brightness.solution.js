function brighten(pixels, delta) {
  return pixels.map((value) => Math.min(255, Math.max(0, value + delta)));
}
