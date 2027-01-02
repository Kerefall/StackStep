function reachable(refs, roots) {
  const seen = new Set();
  const visit = (name) => {
    if (seen.has(name)) return;
    seen.add(name);
    for (const next of refs[name]) visit(next);
  };
  for (const root of roots) visit(root);
  return [...seen].toSorted();
}
