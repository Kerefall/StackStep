function searchLink(text) {
  return `/search?q=${encodeURIComponent(text.trim())}`;
}
