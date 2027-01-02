export const product = { title: "Клавиатура", price: 1200, discount: 20 };

export default function ProductCard() {
  const finalPrice = Math.round(product.price * (1 - product.discount / 100));
  return (
    <article>
      <h2>{product.title}</h2>
      <p>Цена: {product.price} ₽</p>
      <p>Со скидкой: {finalPrice} ₽</p>
    </article>
  );
}
