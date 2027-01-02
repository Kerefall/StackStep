function topScores(scores) {
  return [...scores].sort().reverse().slice(0, 3);
}
