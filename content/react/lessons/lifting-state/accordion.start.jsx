import { useState } from "react";

function Section({ title, children }) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <section>
      <button aria-expanded={isOpen} onClick={() => setIsOpen(!isOpen)}>{title}</button>
      {isOpen && <p>{children}</p>}
    </section>
  );
}

export default function Accordion() {
  return (
    <div>
      <Section title="Доставка">Один день</Section>
      <Section title="Оплата">Картой или наличными</Section>
      <Section title="Возврат">Две недели</Section>
    </div>
  );
}
