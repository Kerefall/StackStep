export default function OrderForm({ onOrder }) {
  function handleSubmit(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    onOrder({
      product: data.get("product"),
      count: Number(data.get("count")),
      gift: data.has("gift"),
    });
  }

  return (
    <form onSubmit={handleSubmit}>
      <label>
        Товар{" "}
        <select name="product">
          <option value="tea">Чай</option>
          <option value="coffee">Кофе</option>
        </select>
      </label>
      <label>
        Количество <input type="number" name="count" defaultValue={1} />
      </label>
      <label>
        <input type="checkbox" name="gift" /> Подарочная упаковка
      </label>
      <button>Заказать</button>
    </form>
  );
}

export function Preview() {
  return <OrderForm onOrder={(order) => console.log(JSON.stringify(order))} />;
}
