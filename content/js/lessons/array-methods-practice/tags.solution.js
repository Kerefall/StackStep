function normalizeTags(tags) {
  return tags
    .map((tag) => tag.trim().toLowerCase())
    .filter((tag) => tag.length >= 2)
    .filter((tag, i, all) => all.indexOf(tag) === i)
    .toSorted();
}
