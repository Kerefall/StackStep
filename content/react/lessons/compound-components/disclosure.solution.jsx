import { createContext, useContext, useState } from "react";

const DisclosureContext = createContext(null);

function Disclosure({ defaultOpen = false, children }) {
  const [open, setOpen] = useState(defaultOpen);
  const toggle = () => setOpen((value) => !value);
  return (
    <DisclosureContext value={{ open, toggle }}>
      {children}
    </DisclosureContext>
  );
}

function DisclosureButton({ children }) {
  const { open, toggle } = useContext(DisclosureContext);
  return <button aria-expanded={open} onClick={toggle}>{children}</button>;
}

function DisclosurePanel({ children }) {
  const { open } = useContext(DisclosureContext);
  return open ? <div>{children}</div> : null;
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
