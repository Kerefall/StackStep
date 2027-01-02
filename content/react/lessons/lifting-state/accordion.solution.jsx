import { useState } from "react";

function Section({ title, isOpen, onToggle, children }) {
  return (
    <section>
      <button aria-expanded={isOpen} onClick={onToggle}>{title}</button>
      {isOpen && <p>{children}</p>}
    </section>
  );
}

export default function Accordion() {
  const [openId, setOpenId] = useState("delivery");

  function toggle(id) {
    setOpenId(openId === id ? null : id);
  }

  return (
    <div>
      <Section title="Доставка" isOpen={openId === "delivery"} onToggle={() => toggle("delivery")}>
        Один день
      </Section>
      <Section title="Оплата" isOpen={openId === "payment"} onToggle={() => toggle("payment")}>
        Картой или наличными
      </Section>
      <Section title="Возврат" isOpen={openId === "return"} onToggle={() => toggle("return")}>
        Две недели
      </Section>
    </div>
  );
}
