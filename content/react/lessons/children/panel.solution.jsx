export default function Panel({ title, footer, children }) {
  return (
    <section>
      <h2>{title}</h2>
      <div className="panel-body">{children}</div>
      <footer>{footer}</footer>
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
