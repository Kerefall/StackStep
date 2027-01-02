const colors = {
  ok: "bg-green-100 text-green-800",
  warn: "bg-yellow-100 text-yellow-800",
  error: "bg-red-100 text-red-800",
};

export default function Badge({ status, children }) {
  return (
    <span className={`rounded px-2 ${colors[status] ?? colors.ok}`}>{children}</span>
  );
}

export function Preview() {
  return <Badge status="error">Сбой</Badge>;
}
