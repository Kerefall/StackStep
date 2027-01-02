import { useState } from "react";

export default function Order({ order }) {
  const [open, setOpen] = useState(false);

  if (!order) return <p>Загрузка…</p>;

  const [packed, setPacked] = useState(false);

  return (
    <div>
      <p>Заказ № {order.id}</p>
      <button onClick={() => setOpen(!open)}>Комментарий</button>
      <button onClick={() => setPacked(true)}>Собран</button>
      {packed && <p>Готов к отправке</p>}
      {open && <p>{order.note}</p>}
    </div>
  );
}

export function Preview() {
  return <Order order={{ id: 7, note: "Позвонить заранее" }} />;
}
