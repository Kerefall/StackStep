type Item = { id: number; title: string };

type Action =
  | { type: "added"; title: string }
  | { type: "renamed"; id: number; title: string }
  | { type: "removed"; id: number };

function reducer(items: Item[], action: Action): Item[] {
  switch (action.type) {
    case "added": {
      const id = Math.max(0, ...items.map((item) => item.id)) + 1;
      return [...items, { id, title: action.title }];
    }
    case "renamed":
      return items.map((item) =>
        item.id === action.id ? { ...item, title: action.title } : item
      );
    case "removed":
      return items.filter((item) => item.id !== action.id);
  }
}

export default function Demo() {
  const items = reducer([], { type: "added", title: "Чай" });
  return <pre>{JSON.stringify(items)}</pre>;
}
