const SEEN = Symbol('seen');

function markSeen(obj) {
  obj[SEEN] = true;
}
function isSeen(obj) {
  return obj[SEEN] === true;
}
