export default function OrderStatus({ status, trackNumber }) {
  if (status === "new") return <p>Заказ принят</p>;
  if (status === "sent") {
    return (
      <div>
        <p>Заказ в пути</p>
        {trackNumber && <p>Трек-номер: {trackNumber}</p>}
      </div>
    );
  }
  return null;
}

export function Preview() {
  return <OrderStatus status="sent" trackNumber="RU42" />;
}
