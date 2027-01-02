function countVotes(votes) {
  const result = new Map();
  for (const name of votes) {
    result.set(name, (result.get(name) ?? 0) + 1);
  }
  return result;
}
