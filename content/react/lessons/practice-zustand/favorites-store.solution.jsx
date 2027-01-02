import { create } from "zustand";
import { persist } from "zustand/middleware";

const useFavorites = create(
  persist(
    (set) => ({
      ids: [],
      toggle: (id) =>
        set((state) => ({
          ids: state.ids.includes(id)
            ? state.ids.filter((item) => item !== id)
            : [...state.ids, id],
        })),
      clear: () => set({ ids: [] }),
    }),
    { name: "favorites" }
  )
);

function FavoriteButton({ product }) {
  const isFavorite = useFavorites((state) => state.ids.includes(product.id));
  const toggle = useFavorites((state) => state.toggle);
  return (
    <button aria-pressed={isFavorite} onClick={() => toggle(product.id)}>
      {product.title}
    </button>
  );
}

function Summary() {
  const count = useFavorites((state) => state.ids.length);
  const clear = useFavorites((state) => state.clear);
  return (
    <div>
      <p>Избранных: {count}</p>
      {count > 0 && <button onClick={clear}>Очистить</button>}
    </div>
  );
}

const products = [{ id: 1, title: "Чай" }, { id: 2, title: "Кофе" }];

export default function App() {
  return (
    <>
      <Summary />
      {products.map((product) => <FavoriteButton key={product.id} product={product} />)}
    </>
  );
}
