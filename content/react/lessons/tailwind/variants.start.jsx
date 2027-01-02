const colors = {};

export default function Badge({ status, children }) {
  return <span className="rounded px-2">{children}</span>;
}

export function Preview() {
  return <Badge status="error">Сбой</Badge>;
}
