export default function OrderStatus({ status, trackNumber }) {
  return (
    <div>
      <p>Заказ принят</p>
      <p>Трек-номер: {trackNumber}</p>
    </div>
  );
}

export function Preview() {
  return <OrderStatus status="sent" trackNumber="RU42" />;
}
