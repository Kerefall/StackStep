function topThree(scores) {
  return scores.toSorted((a, b) => b - a).slice(0, 3);
}
