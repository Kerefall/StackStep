function judgeScore(scores) {
  if (scores.length < 3) return 0;
  const kept = scores.toSorted((a, b) => a - b).slice(1, -1);
  const sum = kept.reduce((acc, score) => acc + score, 0);
  return Math.round(sum / kept.length * 10) / 10;
}
