type PriceTagProps = {
  value: number;
};

export default function PriceTag({ value }: PriceTagProps) {
  return <span>{value}</span>;
}

export function Preview() {
  return <PriceTag value={100} />;
}
