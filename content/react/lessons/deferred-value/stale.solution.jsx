import { memo, useDeferredValue } from "react";

export const history = [];

const SlowList = memo(function SlowList({ query }) {
  history.push("список: " + query);
  return <p>Результаты для: {query}</p>;
});

export default function Results({ query }) {
  const deferredQuery = useDeferredValue(query);
  return (
    <div aria-busy={query !== deferredQuery}>
      <SlowList query={deferredQuery} />
    </div>
  );
}

export function Preview() {
  return <Results query="чай" />;
}
