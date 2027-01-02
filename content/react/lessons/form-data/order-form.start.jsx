export default function OrderForm({ onOrder }) {
  return (
    <form>
      <label>
        Товар{" "}
        <select>
          <option value="tea">Чай</option>
          <option value="coffee">Кофе</option>
        </select>
      </label>
      <label>
        Количество <input type="number" />
      </label>
      <label>
        <input type="checkbox" /> Подарочная упаковка
      </label>
      <button>Заказать</button>
    </form>
  );
}

export function Preview() {
  return <OrderForm onOrder={(order) => console.log(JSON.stringify(order))} />;
}
