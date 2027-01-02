function topScores(scores) {
  return [...scores].sort((a, b) => b - a).slice(0, 3);
}
