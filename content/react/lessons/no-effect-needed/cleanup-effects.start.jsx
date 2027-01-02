import { useEffect, useState } from "react";

export default function Checkout({ items, onPay }) {
  const [total, setTotal] = useState(0);
  const [paid, setPaid] = useState(false);

  useEffect(() => {
    setTotal(items.reduce((sum, item) => sum + item.price, 0));
  }, [items]);

  useEffect(() => {
    if (paid) onPay(total);
  }, [paid]);

  return (
    <div>
      <p>К оплате: {total} ₽</p>
      <button onClick={() => setPaid(true)}>Оплатить</button>
    </div>
  );
}

const sample = [{ price: 200 }, { price: 350 }];

export function Preview() {
  return <Checkout items={sample} onPay={(sum) => console.log("Оплата", sum)} />;
}
