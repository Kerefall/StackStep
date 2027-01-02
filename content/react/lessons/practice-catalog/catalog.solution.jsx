function ProductCard({ product }) {
  return (
    <li>
      <h3>{product.title}</h3>
      <p>{product.price} ₽</p>
      {!product.inStock && <p>Нет в наличии</p>}
    </li>
  );
}

export default function Catalog({ products, maxPrice = Infinity }) {
  const visible = products.filter((product) => product.price <= maxPrice);
  if (visible.length === 0) return <p>Ничего не найдено</p>;
  return (
    <ul>
      {visible.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </ul>
  );
}

const sample = [
  { id: 1, title: "Чай", price: 300, inStock: true },
  { id: 2, title: "Кофе", price: 900, inStock: false },
];

export function Preview() {
  return <Catalog products={sample} />;
}
