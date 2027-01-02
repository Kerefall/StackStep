import { useState } from "react";

export const rendered = [];

function Item({ product, favorites, onToggle }) {
  rendered.push(product.title);
  return (
    <li>
      <button aria-pressed={favorites.has(product.id)} onClick={() => onToggle(product.id)}>
        {product.title}
      </button>
    </li>
  );
}

export default function Favorites({ products }) {
  const [query, setQuery] = useState("");
  const [favorites, setFavorites] = useState(new Set());

  function toggle(id) {
    const next = new Set(favorites);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setFavorites(next);
  }

  const visible = products.filter((p) => p.title.toLowerCase().includes(query.toLowerCase()));

  return (
    <div>
      <label>
        Поиск <input value={query} onChange={(event) => setQuery(event.target.value)} />
      </label>
      <p>В избранном: {favorites.size}</p>
      <ul>
        {visible.map((product) => (
          <Item key={product.id} product={product} favorites={favorites} onToggle={toggle} />
        ))}
      </ul>
    </div>
  );
}

const sample = [{ id: 1, title: "Чай" }, { id: 2, title: "Чашка" }, { id: 3, title: "Кофе" }];

export function Preview() {
  return <Favorites products={sample} />;
}
