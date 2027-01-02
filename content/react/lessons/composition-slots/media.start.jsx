function ListRow({ children }) {
  return <div className="row">{children}</div>;
}

export default function ContactRow({ name }) {
  return <ListRow>{name}</ListRow>;
}

export function Preview() {
  return <ContactRow name="Анна" />;
}
