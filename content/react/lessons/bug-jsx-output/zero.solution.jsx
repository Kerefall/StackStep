export default function Cart({ items }) {
  return (
    <section>
      <h2>Корзина</h2>
      {items.length > 0 && (
        <ul>
          {items.map(item => <li key={item}>{item}</li>)}
        </ul>
      )}
      {items.length === 0 && <p>Корзина пуста</p>}
    </section>
  )
}

export function Preview() {
  return <Cart items={[]} />
}
