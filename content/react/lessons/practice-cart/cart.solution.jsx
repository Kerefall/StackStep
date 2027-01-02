import { createContext, useContext, useReducer } from "react";

const CartContext = createContext([]);
const CartDispatchContext = createContext(null);

function cartReducer(items, action) {
  switch (action.type) {
    case "added": {
      const { product } = action;
      if (items.some((item) => item.id === product.id)) {
        return items.map((item) =>
          item.id === product.id ? { ...item, count: item.count + 1 } : item
        );
      }
      return [...items, { ...product, count: 1 }];
    }
    case "decreased":
      return items
        .map((item) => (item.id === action.id ? { ...item, count: item.count - 1 } : item))
        .filter((item) => item.count > 0);
    default:
      throw new Error("Неизвестное действие: " + action.type);
  }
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
  const dispatch = useContext(CartDispatchContext);
  return (
    <button onClick={() => dispatch({ type: "added", product })}>
      В корзину: {product.title}
    </button>
  );
}

function CartBadge() {
  const items = useContext(CartContext);
  return <p>Товаров: {items.reduce((sum, item) => sum + item.count, 0)}</p>;
}

function CartList() {
  const items = useContext(CartContext);
  const dispatch = useContext(CartDispatchContext);
  const total = items.reduce((sum, item) => sum + item.price * item.count, 0);
  return (
    <>
      <ul>
        {items.map((item) => (
          <li key={item.id}>
            <span>{item.title} × {item.count}</span>
            <button
              aria-label={`Убрать ${item.title}`}
              onClick={() => dispatch({ type: "decreased", id: item.id })}
            >
              −
            </button>
          </li>
        ))}
      </ul>
      <p>Итого: {total} ₽</p>
    </>
  );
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
