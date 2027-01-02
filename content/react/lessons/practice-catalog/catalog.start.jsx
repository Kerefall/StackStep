function ProductCard({ product }) {
  return <li></li>;
}

export default function Catalog({ products, maxPrice }) {
  return <ul></ul>;
}

const sample = [
  { id: 1, title: "Чай", price: 300, inStock: true },
  { id: 2, title: "Кофе", price: 900, inStock: false },
];

export function Preview() {
  return <Catalog products={sample} />;
}
