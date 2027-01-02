export default function Panel({ title }) {
  return (
    <section>
      <h2>{title}</h2>
    </section>
  );
}

export function Preview() {
  return (
    <Panel title="Заказ" footer={<button>Оплатить</button>}>
      <p>Два товара</p>
    </Panel>
  );
}
