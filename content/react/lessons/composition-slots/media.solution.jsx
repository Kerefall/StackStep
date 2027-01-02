function ListRow({ before, children, after }) {
  return (
    <div className="row">
      {before != null && <span className="row-before">{before}</span>}
      <div className="row-body">{children}</div>
      {after != null && <span className="row-after">{after}</span>}
    </div>
  );
}

export default function ContactRow({ name }) {
  return (
    <ListRow before={name[0]} after={<button>Позвонить</button>}>
      {name}
    </ListRow>
  );
}

export function Preview() {
  return <ContactRow name="Анна" />;
}
