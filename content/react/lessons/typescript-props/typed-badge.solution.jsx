type PriceTagProps = {
  value: number;
  currency?: "RUB" | "EUR";
  onClick?: () => void;
};

const signs: Record<"RUB" | "EUR", string> = { RUB: "₽", EUR: "€" };

export default function PriceTag({ value, currency = "RUB", onClick }: PriceTagProps) {
  const text = `${value} ${signs[currency]}`;
  if (onClick) return <button onClick={onClick}>{text}</button>;
  return <span>{text}</span>;
}

export function Preview() {
  return <PriceTag value={100} />;
}
