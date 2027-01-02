type Item = { id: number; title: string };

type Action = { type: "added"; title: string };

function reducer(items: Item[], action: Action): Item[] {
  return items;
}

export default function Demo() {
  const items = reducer([], { type: "added", title: "Чай" });
  return <pre>{JSON.stringify(items)}</pre>;
}
