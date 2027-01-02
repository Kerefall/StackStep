import { createContext, useContext, useReducer } from "react";

const CartContext = createContext([]);
const CartDispatchContext = createContext(null);

function cartReducer(items, action) {
  return items;
}

function CartProvider({ children }) {
  const [items, dispatch] = useReducer(cartReducer, []);
  return (
    <CartContext value={items}>
      <CartDispatchContext value={dispatch}>{children}</CartDispatchContext>
    </CartContext>
  );
}

function AddButton({ product }) {
  return <button>В корзину: {product.title}</button>;
}

function CartBadge() {
  return <p>Товаров: 0</p>;
}

function CartList() {
  return <p>Итого: 0 ₽</p>;
}

const products = [
  { id: 1, title: "Чай", price: 300 },
  { id: 2, title: "Кофе", price: 900 },
];

export default function Shop() {
  return (
    <CartProvider>
      <CartBadge />
      {products.map((product) => <AddButton key={product.id} product={product} />)}
      <CartList />
    </CartProvider>
  );
}
