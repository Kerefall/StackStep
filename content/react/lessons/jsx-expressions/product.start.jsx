export const product = { title: "Клавиатура", price: 1200, discount: 20 };

export default function ProductCard() {
  return (
    <article>
      <h2>Название</h2>
      <p>Цена: </p>
      <p>Со скидкой: </p>
    </article>
  );
}
