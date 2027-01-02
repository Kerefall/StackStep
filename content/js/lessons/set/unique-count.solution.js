function countUnique(visits) {
  return new Set(visits.map((visit) => visit.user)).size;
}
