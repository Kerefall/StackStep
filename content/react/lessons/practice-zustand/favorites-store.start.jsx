import { create } from "zustand";
import { persist } from "zustand/middleware";

const useFavorites = create((set) => ({
  ids: [],
}));

function FavoriteButton({ product }) {
  return <button aria-pressed="false">{product.title}</button>;
}

function Summary() {
  return <p>Избранных: 0</p>;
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
