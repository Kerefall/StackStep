export default function Checkout({ items, onPay }) {
  const total = items.reduce((sum, item) => sum + item.price, 0);

  return (
    <div>
      <p>К оплате: {total} ₽</p>
      <button onClick={() => onPay(total)}>Оплатить</button>
    </div>
  );
}

const sample = [{ price: 200 }, { price: 350 }];

export function Preview() {
  return <Checkout items={sample} onPay={(sum) => console.log("Оплата", sum)} />;
}
