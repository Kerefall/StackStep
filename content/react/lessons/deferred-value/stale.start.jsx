import { memo, useDeferredValue } from "react";

export const history = [];

const SlowList = memo(function SlowList({ query }) {
  history.push("список: " + query);
  return <p>Результаты для: {query}</p>;
});

export default function Results({ query }) {
  return (
    <div>
      <SlowList query={query} />
    </div>
  );
}

export function Preview() {
  return <Results query="чай" />;
}
