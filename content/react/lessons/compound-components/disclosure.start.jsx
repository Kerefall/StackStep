import { createContext, useContext, useState } from "react";

const DisclosureContext = createContext(null);

function Disclosure({ defaultOpen = false, children }) {
  return children;
}

function DisclosureButton({ children }) {
  return <button>{children}</button>;
}

function DisclosurePanel({ children }) {
  return <div>{children}</div>;
}

export default function Faq() {
  return (
    <>
      <Disclosure>
        <h3><DisclosureButton>Это бесплатно?</DisclosureButton></h3>
        <DisclosurePanel>Да, полностью</DisclosurePanel>
      </Disclosure>
      <Disclosure defaultOpen>
        <h3><DisclosureButton>Нужен ли опыт?</DisclosureButton></h3>
        <DisclosurePanel>Хватит основ JavaScript</DisclosurePanel>
      </Disclosure>
    </>
  );
}
